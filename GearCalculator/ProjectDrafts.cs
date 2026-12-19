using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;

namespace GearCalculator;

public partial class MainWindow
{
    private sealed record Draft(int Type, string[] Values);
    private sealed record Snapshot(string Title, Draft? State, WorkshopJob? Job = null);
    private readonly List<Draft> past = new(), future = new();
    private readonly DispatcherTimer saveTimer = new() { Interval = TimeSpan.FromMilliseconds(400) };
    private Draft? current;
    private string draftFolder = "";
    private bool restoring, pending;

    private TextBox[] DraftFields => [txtModule, txtTeeth, txtPressure, txtWidth, txtHelixAngle,
        txtBevel, txtBore, txtKeyWidth, txtKeyDepth, txtPipeDia, txtShift, txtBacklash];

    private Draft Capture() => new(cmbGearType.SelectedIndex, DraftFields.Select(box => box.Text).ToArray());

    private void Check(Draft state)
    {
        if (state is null || state.Type < 0 || state.Type >= cmbGearType.Items.Count ||
            state.Values is null || state.Values.Length != DraftFields.Length ||
            state.Values.Any(v => v is null || v.Length > 512))
            throw new InvalidDataException();
    }

    private string LocalPath(string name) => System.IO.Path.Combine(draftFolder, name + ".json");

    private void Write<T>(string name, T value)
    {
        Directory.CreateDirectory(draftFolder);
        string path = LocalPath(name);
        string temp = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            File.WriteAllText(temp, JsonSerializer.Serialize(value));
            File.Move(temp, path, true);
        }
        finally { if (File.Exists(temp)) File.Delete(temp); }
    }

    private void WithStorage(Action action)
    {
        try { action(); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or JsonException or InvalidDataException)
        {
            DraftStatus.Text = T("Yerel kayıt okunamadı veya yazılamadı.", "Local storage could not be read or written.");
        }
    }

    internal void StartDrafts(string folder)
    {
        if (current != null) return;
        draftFolder = folder;
        WithStorage(() => {
            if (!File.Exists(LocalPath("draft"))) return;
            Restore(JsonSerializer.Deserialize<Draft>(File.ReadAllText(LocalPath("draft")))!);
            DraftStatus.Text = T("Taslak geri yüklendi.", "Draft restored.");
        });
        current = Capture();
        WorkshopPane.ShelfSave.Click += (_, _) => SaveWorkshop();
        WorkshopPane.ShelfA.Click += (_, _) => OpenWorkshopItem(true);
        WorkshopPane.ShelfB.Click += (_, _) => OpenWorkshopItem(false);
        WithStorage(() => ShowShelf(ReadShelf(recover: true)));
        saveTimer.Tick += (_, _) => FlushDraft();
        Closed += (_, _) => FlushDraft();
        foreach (var box in DraftFields) box.TextChanged += (_, _) => QueueEdit();
        cmbGearType.SelectionChanged += (_, _) => QueueEdit();
    }

    // Treat bulk operations (clear or import) as one reversible action.
    private void QueueEdit()
    {
        if (restoring || pending) return;
        pending = true;
        Dispatcher.InvokeAsync(CommitEdit, DispatcherPriority.DataBind);
    }

    private void CommitEdit()
    {
        if (!pending || current == null) return;
        pending = false;
        var next = Capture();
        if (next.Type == current.Type && next.Values.SequenceEqual(current.Values)) return;
        past.Add(current);
        if (past.Count > 60) past.RemoveAt(0);
        future.Clear();
        current = next;
        ScheduleSave();
    }

    private void ScheduleSave()
    {
        UndoDraft.IsEnabled = past.Count > 0;
        RedoDraft.IsEnabled = future.Count > 0;
        saveTimer.Stop();
        saveTimer.Start();
    }

    internal void FlushDraft()
    {
        CommitEdit();
        if (!saveTimer.IsEnabled || current == null) return;
        saveTimer.Stop();
        WithStorage(() => {
            Check(current);
            Write("draft", current);
            DraftStatus.Text = T("Taslak bu cihazda", "Draft saved locally");
        });
    }

    private void Restore(Draft state)
    {
        Check(state);
        restoring = true;
        try
        {
            cmbGearType.SelectedIndex = state.Type;
            var boxes = DraftFields;
            for (int i = 0; i < boxes.Length; i++) boxes[i].Text = state.Values[i];
            InvalidateResult();
        }
        finally { restoring = false; }
    }

    private void Travel(List<Draft> source, List<Draft> target)
    {
        CommitEdit();
        if (source.Count == 0 || current == null) return;
        Restore(source[^1]);
        target.Add(current);
        current = source[^1];
        source.RemoveAt(source.Count - 1);
        ScheduleSave();
    }

    private void UndoDraft_Click(object sender, RoutedEventArgs e) => Travel(past, future);
    private void RedoDraft_Click(object sender, RoutedEventArgs e) => Travel(future, past);

    // Recovery is read-only. Never overwrite the original array with a partial list.
    private List<Snapshot> ReadShelf(bool recover = false)
    {
        if (!File.Exists(LocalPath("projects"))) return [];
        using var document = JsonDocument.Parse(File.ReadAllText(LocalPath("projects")));
        if (document.RootElement.ValueKind != JsonValueKind.Array) throw new InvalidDataException();
        var items = new List<Snapshot>();
        foreach (var entry in document.RootElement.EnumerateArray())
        {
            try
            {
                var item = entry.Deserialize<Snapshot>();
                if (string.IsNullOrWhiteSpace(item?.Title)) throw new InvalidDataException();
                if (item.State != null) Check(item.State);
                if (item.Job == null ? item.State == null : !WorkshopEngine.IsValidJob(item.Job))
                    throw new InvalidDataException();
                items.Add(item);
            }
            catch (Exception error) when (recover && (error is JsonException or InvalidDataException))
            {
                DraftStatus.Text = WorkshopPane.ShelfStatus.Text =
                    T("Bozuk kayıt var. Kitaplık salt okunur.", "Damaged project. Library is read-only.");
                SaveSnapshot.IsEnabled = WorkshopPane.ShelfSave.IsEnabled = false;
            }
        }
        return items;
    }

    private void ShowShelf(List<Snapshot> items)
    {
        WorkshopPane.ShelfList.ItemsSource = items.Where(i => i.Job != null).ToList();
        WorkshopPane.ShelfList.SelectedIndex = 0;
        Projects.ItemsSource = items;
        Projects.SelectedIndex = items.Count > 0 ? 0 : -1;
        OpenSnapshot.IsEnabled = items.Count > 0;
        RemoveSnapshot.IsEnabled = items.Count > 0 && SaveSnapshot.IsEnabled;
        WorkshopPane.ShelfA.IsEnabled = WorkshopPane.ShelfB.IsEnabled = WorkshopPane.ShelfList.Items.Count > 0;
    }

    private void SaveSnapshot_Click(object sender, RoutedEventArgs e) => WithStorage(() => {
        FlushDraft();
        string title = ProjectName.Text.Trim();
        var items = ReadShelf();
        if (title == "" || items.Any(i => i.Title == title))
        {
            DraftStatus.Text = T("Benzersiz bir proje adı girin.", "Enter a unique project name.");
            ProjectName.Focus();
            return;
        }
        var state = Capture();
        Check(state);
        var job = previewInput == null ? null : WorkshopEngine.FromSingleGear(previewInput);
        items.Insert(0, new Snapshot(title, state, job != null && WorkshopEngine.IsValidJob(job) ? job : null));
        Write("projects", items);
        ShowShelf(items);
        ProjectName.Clear();
        DraftStatus.Text = T("Proje kaydedildi.", "Project saved.");
    });

    private void OpenSnapshot_Click(object sender, RoutedEventArgs e)
    {
        if (Projects.SelectedItem is not Snapshot item) return;
        CommitEdit();
        if (item.State == null && item.Job != null)
        {
            WorkshopPane.ShowProject(item.Job, item.Title, true);
            OpenWorkshop(true);
            return;
        }
        Restore(item.State!);
        QueueEdit();
        FlushDraft();
        ProjectShelf.IsExpanded = false;
    }

    private void SaveWorkshop()
    {
        var pane = WorkshopPane;
        string name = pane.ShelfTitle.Text.Trim();
        var job = pane.ShelfSelection;
        pane.ShelfStatus.Text = T("Kaydedilemedi", "Save failed");
        WithStorage(() => {
            var items = ReadShelf();
            if (job == null || !WorkshopEngine.IsValidJob(job))
                pane.ShelfStatus.Text = T("Sonuç seçin", "Select a result");
            else if (name == "" || name.Length > 60 || items.Any(i => i.Title == name))
                pane.ShelfStatus.Text = T("Yeni ad girin", "Enter a new name");
            else
            {
                items.Insert(0, new Snapshot(name, null, job));
                Write("projects", items);
                ShowShelf(items);
                pane.ShelfTitle.Clear();
                pane.ShelfStatus.Text = T("Kaydedildi", "Saved");
            }
        });
    }

    private void OpenWorkshopItem(bool baseline)
    {
        if (WorkshopPane.ShelfList.SelectedItem is Snapshot { Job: not null } item)
            WorkshopPane.ShowProject(item.Job, item.Title, baseline);
    }

    private void RemoveSnapshot_Click(object sender, RoutedEventArgs e)
    {
        if (Projects.SelectedItem is not Snapshot item ||
            MessageBox.Show(this, T("Proje silinsin mi?", "Delete project?"), item.Title,
                MessageBoxButton.YesNo, MessageBoxImage.Question, MessageBoxResult.No) != MessageBoxResult.Yes) return;
        WithStorage(() => {
            var items = ReadShelf();
            items.RemoveAll(i => i.Title == item.Title && i.Job == item.Job && i.State?.Type == item.State?.Type &&
                (i.State == null || i.State.Values.SequenceEqual(item.State!.Values)));
            Write("projects", items);
            ShowShelf(items);
        });
    }
}
