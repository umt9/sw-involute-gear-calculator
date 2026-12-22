using System.Windows;
using System.Windows.Controls;
using GearCalculator;
using System.IO;
using System.Text.Json;

// Exercise the compiled WPF controls in memory. No window or file picker is shown.
internal static class Program
{
    private static void Require(bool ok, string message)
    {
        if (!ok) throw new InvalidOperationException(message);
    }

    private static Button FindButton(DependencyObject parent, string tag)
    {
        var pending = new Stack<DependencyObject>();
        pending.Push(parent);
        while (pending.TryPop(out var node))
        {
            if (node is Button button && Equals(button.Tag, tag)) return button;
            foreach (object child in LogicalTreeHelper.GetChildren(node))
                if (child is DependencyObject item) pending.Push(item);
        }
        throw new InvalidOperationException("Missing action: " + tag);
    }

    private static void Click(Button button)
    {
        Require(button.IsEnabled, "Disabled button: " + button.Name);
        button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
    }

    private static void LibrarySafety()
    {
        var folder = Directory.CreateTempSubdirectory("library-check-").FullName;
        var path = Path.Combine(folder, "projects.json");
        var pair = new WorkshopJob(1, WorkshopKind.ExternalSpur, 2, 20, 40, 20, null, false);
        var reduction = pair with { Module = 2.5, Teeth2 = 60 };
        string Row(WorkshopJob job) => JsonSerializer.Serialize(new { Title = "Redüktör", Job = job });
        string both = $"[{Row(pair)},{Row(reduction)}]";
        File.WriteAllText(path, both);
        MainWindow Start()
        {
            var w = new MainWindow();
            w.StartDrafts(folder);
            return w;
        }
        var a = Start();
        var b = Start();
        a.ProjectSearch.Text = "REDUKTOR";
        Require(a.Projects.Items.Count == 2, "Accent search lost duplicate.");
        a.Projects.SelectedIndex = 1;
        Require(a.SelectedInfo.Text.Contains("20/60"), "Wrong summary.");
        Click(a.OpenSnapshot);
        Require(a.WorkshopPane.ShelfSelection == reduction, "Wrong duplicate opened.");
        Click(b.CopySnapshot);
        string changed = File.ReadAllText(path);
        Click(a.CopySnapshot);
        Require(File.ReadAllText(path) == changed, "A stale window wrote into a changed library.");
        Require(a.Projects.SelectedIndex == -1 && !a.RemoveSnapshot.IsEnabled, "Stale selection still active.");
        a.Close();
        b.Close();

        File.WriteAllText(path, both);
        var w = Start();
        w.WorkshopPane.ShowProject(pair, "Active", true);
        w.ProjectSearch.Text = "REDUKTOR";
        w.Projects.SelectedIndex = 1;
        Click(w.CopySnapshot);
        Require(w.SelectedJob == reduction && w.WorkshopPane.ShelfSelection == pair,
            "Copy changed draft or copied the wrong project.");
        string exported = Path.Combine(folder, "copy.gearjob");
        WorkshopEngine.WriteJob(exported, w.SelectedJob!);
        var read = WorkshopEngine.ReadJob(exported);
        double Center(WorkshopJob j) => WorkshopEngine.Geometry(j.Kind, j.Module, j.Teeth1, j.Teeth2!.Value, 0).Distance;
        Require(Center(read) == 100 && Center(w.WorkshopPane.ShelfSelection!) == 60, "Wrong centers.");
        w.Projects.SelectedIndex = 2;
        Require(w.SelectedJob == reduction, "Original altered by copy.");
        w.RemoveSelected();
        Require(w.Projects.Items.Count == 2, "Wrong number removed.");
        w.Projects.SelectedIndex = 1;
        Require(w.SelectedJob == pair, "Removed wrong sibling.");
        string intact = File.ReadAllText(path);
        w.ProjectSearch.Text = "no match";
        w.RemoveSelected();
        Require(!w.RemoveSnapshot.IsEnabled && File.ReadAllText(path) == intact, "Empty filter deleted project.");
        w.ProjectSearch.Clear();
        using (File.Open(path, FileMode.Open, FileAccess.Read, FileShare.Read))
        {
            Click(w.CopySnapshot);
            Require(w.DraftStatus.Text.Contains("durduruldu") && w.Projects.Items.Count == 2,
                "Failed replacement reported success.");
        }
        Require(File.ReadAllText(path) == intact, "Failed replacement damaged library.");
        w.Close();
        Console.WriteLine("PASS REDUKTOR duplicate selection, copy, 100/60 centers, exact delete, empty search and denied replace.");

        File.WriteAllText(path, $"[{Row(pair)}]");
        a = Start();
        b = Start();
        b.RemoveSelected();
        b.WorkshopPane.ShowProject(reduction, "New", true);
        b.WorkshopPane.ShelfTitle.Text = "Redüktör";
        Click(b.WorkshopPane.ShelfSave);
        Require(b.SelectedJob == reduction, "Same-title replacement failed.");
        changed = File.ReadAllText(path);
        a.RemoveSelected();
        Require(File.ReadAllText(path) == changed && a.Projects.SelectedIndex == -1, "Stale delete lost replacement.");
        b.txtTeeth.Text = "36";
        b.FlushDraft();
        a.txtTeeth.Text = "42";
        a.FlushDraft();
        a.Close();
        b.Close();
        w = Start();
        Require(w.txtTeeth.Text == "36", "Concurrent autosave overwrote new draft.");
        w.Close();
        File.WriteAllText(path, $"[{Row(pair)},{Row(pair)}]");
        w = Start();
        Require(!w.RemoveSnapshot.IsEnabled, "Ambiguous delete enabled.");
        w.Close();
        foreach (var bad in new[] { "null", "{\"Title\":\"a\",\"Title\":\"b\"}",
            Row(pair).Replace("\"Module\":2", "\"Module\":2,\"Future\":7"),
            Row(pair).Replace("\"Module\":2", "\"Module\":3,\"Module\":2") })
        {
            var raw = $"[{bad},{Row(reduction)}]";
            File.WriteAllText(path, raw);
            w = Start();
            Require(w.SelectedJob == reduction && !w.SaveSnapshot.IsEnabled && !w.CopySnapshot.IsEnabled &&
                !w.RemoveSnapshot.IsEnabled && w.ExportSnapshot.IsEnabled, "Unsafe partial recovery.");
            w.Close();
            Require(File.ReadAllText(path) == raw, "Unknown data lost.");
        }
        File.WriteAllText(path, "[{");
        w = Start();
        Require(!w.SaveSnapshot.IsEnabled && !w.WorkshopPane.ShelfSave.IsEnabled, "Broken file writable.");
        w.Close();
        Console.WriteLine("PASS two windows, same-name replacement, stale copy/delete/draft, ambiguous rows and strict recovery.");
    }

    [STAThread]
    public static void Main(string[] args)
    {
        var app = new App();
        LibrarySafety();
        var window = new MainWindow();
        var workshop = (WorkshopControl)window.FindName("WorkshopPane");
        T MainField<T>(string id) => (T)window.FindName(id);
        T Field<T>(string id) => (T)workshop.FindName(id);
        void Set(string id, string value) => MainField<TextBox>(id).Text = value;
        void Calculate() => Click(MainField<Button>("btnGenerate"));
        bool Exportable() => MainField<Button>("btnExport").IsEnabled;
        string Message() => MainField<TextBlock>("lblValidation").Text;
        bool Enabled(string id) => Field<Button>(id).IsEnabled;

        Set("txtModule", "2");
        Set("txtPressure", "20");
        Set("txtTeeth", "20");
        Calculate();
        Require(Exportable() && Message() == "", "Standard spur should allow DXF.");
        bool CanPaste(TextBox box, string text)
        {
            box.SelectAll();
            var args = new DataObjectPastingEventArgs(new DataObject(DataFormats.UnicodeText, text), false, DataFormats.UnicodeText);
            box.RaiseEvent(args);
            return !args.CommandCancelled;
        }
        Require(!CanPaste(window.txtTeeth,"-1") && !CanPaste(window.txtTeeth,"20.5") &&
            !CanPaste(window.txtTeeth,"2001") && CanPaste(window.txtTeeth,"2000"), "Single tooth bounds");
        Require(CanPaste(window.txtShift,"-0,2") && !CanPaste(window.txtShift,"-0,51"),"Profile shift bounds");
        Require(CanPaste(window.txtBore,"34") && !CanPaste(window.txtBore,"35"), "Bore root boundary");
        Require(!CanPaste(workshop.PlanMin,"301") && !CanPaste(workshop.MeasureAngle,"45"), "Workshop bounds");
        Click(window.btnPlay);
        Require(window.btnPlay.Content.ToString()!.Contains("Duraklat"),"Native animation did not start");
        Click(window.btnPlay);
        Require(window.btnPlay.Content.ToString()!.Contains("Oynat"),"Native animation did not stop");
        Console.WriteLine("PASS native bounds, signed shift, bore geometry and single play/pause.");
        if (Environment.GetEnvironmentVariable("GEAR_RENDER") is { } screens)
        {
            Directory.CreateDirectory(screens);
            void Render(string name)
            {
                var element=(FrameworkElement)window.Content;
                var size=new Size(1390,880);
                element.Measure(size);
                element.Arrange(new Rect(size));
                element.UpdateLayout();
                var image=new System.Windows.Media.Imaging.RenderTargetBitmap(1390,880,96,96,System.Windows.Media.PixelFormats.Pbgra32);
                image.Render(element);
                var encoder=new System.Windows.Media.Imaging.PngBitmapEncoder();
                encoder.Frames.Add(System.Windows.Media.Imaging.BitmapFrame.Create(image));
                using var file=File.Create(Path.Combine(screens,name+".png"));
                encoder.Save(file);
            }
            Render("native-single");
            Click(window.btnWorkshopTab);
            Render("native-workshop");
            Click(window.btnTheme);
            Render("native-light");
            Click(window.btnTheme);
            Click(window.btnSingleTab);
        }
        foreach (string input in new[] { "20,5", "10.000", "0", "", "1e2" })
        {
            Set("txtTeeth", input);
            Require(!Exportable(), "Stale DXF.");
            Calculate();
            Require(!Exportable() && Message().Contains("Diş sayısı"), "Invalid count: " + input);
        }
        Set("txtTeeth", "20");
        Set("txtBore", "35");
        Calculate();
        Require(!Exportable() && Message().Contains("Mil deliği"), "Invalid bore.");
        Set("txtBore", "8");
        Set("txtModule", "");
        Calculate();
        Require(!Exportable() && Message().Contains("Modül"), "Missing module.");
        Set("txtModule", "2,5");
        Calculate();
        Require(Exportable(), "Decimal comma was rejected.");
        MainField<ComboBox>("cmbGearType").SelectedIndex = 1;
        Set("txtHelixAngle", "");
        Calculate();
        Require(Message().Contains("Helis"), "Missing helix angle.");
        Set("txtHelixAngle", "-30");
        Calculate();
        Require(Message() == "" && MainField<TextBlock>("lblModule").Text.Contains("Normal"), "Helical inputs.");
        MainField<ComboBox>("cmbGearType").SelectedIndex = 3;
        Set("txtBevel", "37,15");
        Calculate();
        Require(Message() == "" && !Exportable(), "Bevel input.");
        Set("txtBevel", "90");
        Calculate();
        Require(Message().Contains("Koni"), "Invalid cone angle.");

        Click(MainField<Button>("btnWorkshopTab"));
        var measure = FindButton(workshop, "FindModules");
        Click(measure);
        Require(Enabled("MeasureSave") && Enabled("MeasureImport"), "Measurement unavailable.");
        Field<TextBox>("MeasureTeeth").Text = "10.000";
        Require(!Enabled("MeasureSave") && !Enabled("MeasureImport"), "Stale measurement.");
        Click(measure);
        Require(!Enabled("MeasureSave") && Field<TextBlock>("MeasureError").Text.Contains("rakam"), "Ambiguous measurement.");
        Field<TextBox>("MeasureTeeth").Text = "2000";
        Field<TextBox>("MeasureDiameter").Text = "0,0001";
        Click(measure);
        Require(!Field<TextBlock>("MeasureSummary").Text.Contains("modül 0 mm"), "Tiny module displayed as zero.");
        Field<TextBox>("MeasureDiameter").Text = "44";
        Field<TextBox>("MeasureTeeth").Text = "4";
        Field<TextBox>("MeasureAngle").Text = "42";
        Click(measure);
        Require(!Enabled("MeasureSave") && !Enabled("MeasureImport"), "Overlapping profile.");
        Field<TabControl>("WorkshopTabs").SelectedIndex = 1;
        var plan = FindButton(workshop, "FindPairs");
        Click(plan);
        Require(Enabled("PairSave") && Enabled("PairImport2"), "Valid plan.");
        Field<TextBox>("PlanShift").Text = "0,2";
        Field<TextBox>("PlanBacklash").Text = "0,1";
        Click(plan);
        Click(Field<Button>("PairImport2"));
        Require(MainField<TextBox>("txtShift").Text == "-0,2" &&
            MainField<TextBox>("txtBacklash").Text == "0,1" && Exportable(), "Wheel import or DXF failed.");
        Click(MainField<Button>("btnWorkshopTab"));
        Field<TabControl>("WorkshopTabs").SelectedIndex = 1;
        Field<TextBox>("PlanBacklash").Text = "-0,1";
        Click(plan);
        Require(!Enabled("PairSave"), "Invalid backlash accepted.");
        Field<TextBox>("PlanShift").Text = Field<TextBox>("PlanBacklash").Text = "0";
        Field<TextBox>("PlanAngle").Text = "42";
        Click(plan);
        Require(!Enabled("PairSave") && !Enabled("PairImport1") && !Enabled("PairImport2") &&
            Field<DataGrid>("PairGrid").Items.Count == 0 &&
            Field<TextBlock>("PlanSummary").Text.Contains("çizilebilir"), "Impossible spur plan.");
        Field<TextBox>("PlanAngle").Text = "20";
        Click(plan);
        Require(Enabled("PairSave"), "Plan did not recover.");
        Field<TextBox>("PlanRatio").Text = "3";
        Require(!Enabled("PairSave") && !Enabled("PairImport2"), "Stale pair.");
        Field<ComboBox>("PlanKind").SelectedIndex = 2;
        Click(plan);
        Require(Enabled("PairSave"), "Helical plan.");
        Field<CheckBox>("PinionRight").IsChecked = false;
        Require(!Enabled("PairSave"), "Stale helix direction.");
        workshop.CompareCurrentGear(new GearInput(GearType.Spur, 2, 20));
        Require(Enabled("CurrentSave") && Field<DataGrid>("CompareGrid").Items.Count > 0, "Comparison unavailable.");
        Require(Field<TextBlock>("JobAName").Text.Contains("z=20"), "Snapshot not identified.");
        foreach (string folder in args)
        {
            workshop.LoadJob(System.IO.Path.Combine(folder, "pair-0.gearjob"), true);
            workshop.LoadJob(System.IO.Path.Combine(folder, "measurement.gearjob"), false);
            var rows = Field<DataGrid>("CompareGrid").Items.Cast<WorkshopControl.CompareRow>().ToArray();
            Require(!Enabled("CurrentSave") && Field<TextBlock>("CompareError").Text == "", "Import failed.");
            Require(rows.Any(r => r.Label.Contains("d₁ (") && r.A == "40") &&
                rows.Any(r => r.Label.Contains("d₂ (") && r.A == "80") &&
                rows.Any(r => r.Label.Contains("Merkez") && r.A == "60") &&
                rows.Any(r => r.Label.Contains("Oran") && r.A == "2"), "Pair mismatch.");
            Require(rows.Any(r => r.Label.Contains("Modül") && r.B == "2") &&
                rows.Any(r => r.Label.Contains("Beklenen") && r.B == "-0,08") &&
                rows.Any(r => r.Label == "Ölçüm toleransı" && r.B == "Uygun"), "Measurement mismatch.");
            Console.WriteLine($"WPF {folder}: d1=40 d2=80 a=60 ratio=2, m=2 deviation=-0.08 within.");
            workshop.LoadJob(System.IO.Path.Combine(folder, "missing.gearjob"), false);
            Require(Field<TextBlock>("CompareError").Text != "" &&
                rows.SequenceEqual(Field<DataGrid>("CompareGrid").Items.Cast<WorkshopControl.CompareRow>()),
                "A failed load replaced the comparison.");
        }
        window.Close();
        string folderPath = System.IO.Directory.CreateTempSubdirectory("gear-draft-").FullName;
        var first = new MainWindow();
        first.StartDrafts(folderPath);
        first.txtTeeth.Text = "22";
        first.FlushDraft();
        first.ProjectName.Text = "Test";
        Click(first.SaveSnapshot);
        first.txtTeeth.Text = "33";
        first.FlushDraft();
        Click(first.UndoDraft);
        Require(first.txtTeeth.Text == "22", "Undo failed.");
        Click(first.RedoDraft);
        Require(first.txtTeeth.Text == "33", "Redo failed.");
        first.Close();
        var second = new MainWindow();
        second.StartDrafts(folderPath);
        Require(second.txtTeeth.Text == "33", "Recovery failed.");
        Click(second.OpenSnapshot);
        Require(second.txtTeeth.Text == "22" && !second.btnExport.IsEnabled, "Project restore failed.");
        var pair = new WorkshopJob(1, WorkshopKind.ExternalSpur, 2, 20, 40, 20, null, false);
        second.WorkshopPane.ShowProject(pair, "Reference", true);
        second.WorkshopPane.ShelfTitle.Text = "Pair";
        Click(second.WorkshopPane.ShelfSave);
        Require(second.Projects.Items.Count == 2, "Shared library save failed.");
        second.Close();
        var third = new MainWindow();
        third.StartDrafts(folderPath);
        Click(third.OpenSnapshot);
        Require(third.WorkshopPane.ShelfSelection == pair, "Pair not restored to A.");
        Click(third.WorkshopPane.ShelfB);
        Require(third.WorkshopPane.JobBName.Text == "Pair", "Pair not restored to B.");
        Click(third.WorkshopPane.ManageProjects);
        Require(third.ProjectShelf.IsExpanded && third.Projects.SelectedItem == third.WorkshopPane.ShelfList.SelectedItem,
            "Manage projects lost the Workshop selection.");
        third.ProjectSearch.Text = "NO MATCH";
        Require(!third.CopySnapshot.IsEnabled && !third.ExportSnapshot.IsEnabled && !third.OpenSnapshot.IsEnabled, "Empty search actions.");
        third.ProjectSearch.Text = "paır";
        Require(third.Projects.Items.Count == 1 && third.ExportSnapshot.IsEnabled, "Turkish search or job export unavailable.");
        var beforeCopy = third.txtTeeth.Text;
        Click(third.CopySnapshot);
        Require(third.Projects.Items.Count == 3 && third.txtTeeth.Text == beforeCopy &&
            third.ProjectSearch.Text == "" && third.ExportSnapshot.IsEnabled, "Copy replaced active input.");
        Click(third.OpenSnapshot);
        Require(third.WorkshopPane.ShelfSelection == pair, "Copied pair changed.");
        third.ProjectSearch.Text = "Test";
        Require(!third.ExportSnapshot.IsEnabled && third.CopySnapshot.IsEnabled, "Draft should be copyable but not exportable.");
        third.Close();
        string saved = System.IO.Path.Combine(folderPath, "projects.json");
        var damaged = "[null," + System.IO.File.ReadAllText(saved)[1..];
        System.IO.File.WriteAllText(saved, damaged);
        var recovered = new MainWindow();
        recovered.StartDrafts(folderPath);
        Require(recovered.Projects.Items.Count == 3 && !recovered.CopySnapshot.IsEnabled && !recovered.SaveSnapshot.IsEnabled &&
            !recovered.RemoveSnapshot.IsEnabled && !recovered.WorkshopPane.ShelfSave.IsEnabled, "Recovery must protect the original library.");
        Click(recovered.OpenSnapshot);
        Require(recovered.WorkshopPane.ShelfSelection == pair, "Valid project inaccessible after damage.");
        recovered.Close();
        Require(System.IO.File.ReadAllText(saved) == damaged, "Recovery overwrote projects.");
        Console.WriteLine("Read-only recovery preserved valid projects and the original file.");
        Console.WriteLine("Windows shelf, undo/redo and crash draft persistence passed.");
        app.Shutdown();
        Console.WriteLine("WPF input, DXF, comparison and stale result checks passed.");
    }
}
