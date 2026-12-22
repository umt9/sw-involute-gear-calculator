using Microsoft.Win32;
using System.Globalization;
using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;

namespace GearCalculator;

public partial class WorkshopControl : UserControl
{
    public event EventHandler<GearInput>? ImportRequested;

    private bool _isTurkish = true;
    private bool _ready;
    private bool _compactLayout;
    private MeasureRequest? _measurement;
    private PlanRequest? _plan;
    private List<PairCandidate> _pairs = [];
    private WorkshopJob? _jobA;
    private WorkshopJob? _jobB;
    private string? _jobAPath;
    private string? _jobBPath;
    private bool _jobAIsCurrent;

    public bool IsTurkish
    {
        get => _isTurkish;
        set
        {
            if (_isTurkish == value)
                return;
            _isTurkish = value;
            if (_ready)
                RefreshLanguage();
        }
    }

    public WorkshopControl()
    {
        InitializeComponent();
        foreach (TextBox input in new[] { MeasureTeeth, MeasureDiameter, MeasureTolerance, MeasureAngle })
            input.TextChanged += (_, _) =>
            {
                MeasureError.Text = "";
                if (!_measurement.HasValue) return;
                _measurement = null;
                RefreshMeasurements();
            };
        foreach (TextBox input in new[] { PlanMin, PlanMax, PlanModule, PlanAngle, PlanDistance, PlanRatio,
                     PlanDistanceTolerance, PlanRatioTolerance, PlanArrangementAngle, PlanShift, PlanBacklash })
            input.TextChanged += (_, _) => ClearPlan();
        PinionRight.Checked += (_, _) => ClearPlan();
        PinionRight.Unchecked += (_, _) => ClearPlan();
        SizeChanged += WorkshopSizeChanged;
        _ready = true;
        RefreshLanguage();
    }

    private void WorkshopSizeChanged(object sender, SizeChangedEventArgs e)
    {
        bool compact = e.NewSize.Width < 600;
        if (compact == _compactLayout) return;
        _compactLayout = compact;

        foreach (var tab in new[] { MeasureTab, PlanTab, CompareTab })
        {
            var layout = (Grid)tab.Content;
            layout.ColumnDefinitions[0].Width = compact ? new GridLength(1, GridUnitType.Star) : new GridLength(290);
            layout.ColumnDefinitions[1].Width = new GridLength(compact ? 0 : 12);
            layout.ColumnDefinitions[2].Width = compact ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
            layout.RowDefinitions[1].Height = compact ? new GridLength(1, GridUnitType.Star) : new GridLength(0);
            Grid.SetRow(layout.Children[1], compact ? 1 : 0);
            Grid.SetColumn(layout.Children[1], compact ? 0 : 2);
        }
    }

    private void ClearPlan()
    {
        PlanError.Text = "";
        if (!_plan.HasValue) return;
        _plan = null;
        _pairs.Clear();
        RefreshPairs();
    }

    public void CompareCurrentGear(GearInput gear)
    {
        WorkshopJob job = WorkshopEngine.FromSingleGear(gear);
        if (!WorkshopEngine.IsValidJob(job))
            return;

        _jobA = job;
        _jobAPath = null;
        _jobAIsCurrent = true;
        CompareError.Text = "";
        WorkshopTabs.SelectedItem = CompareTab;
        RefreshComparison();
    }

    private readonly record struct MeasureRequest(int Teeth, double Diameter, double Tolerance, double Angle);
    private readonly record struct PlanRequest(WorkshopKind Kind, double Module, double Angle, double Arrangement,
        bool PinionRight, double Distance, double Ratio, double DistanceTolerance, double RatioTolerance,
        int MinTeeth, int MaxTeeth, double Shift, double Backlash);
    private sealed record ModuleRow(ModuleCandidate Candidate, string Module, string Diameter, string Error, string Status);
    private sealed record PairRow(PairCandidate Candidate, int Teeth1, int Teeth2, string Ratio, string Distance,
        string RatioError, string DistanceError, string Status);
    internal sealed record CompareRow(string Label, string A, string B, string Delta);

    private CultureInfo DisplayCulture => _isTurkish ? CultureInfo.GetCultureInfo("tr-TR") : CultureInfo.GetCultureInfo("en-US");
    private string L(string tr, string en) => _isTurkish ? tr : en;
    private string F(double value) => GearNumbers.Display(value, DisplayCulture);
    private string NumberOrDash(double? value) => value.HasValue ? F(value.Value) : "—";
    private static bool ReadNumber(TextBox box, out double value) => GearNumbers.TryRead(box.Text, out value);

    private static bool ReadPositive(TextBox box, out double value) =>
        ReadNumber(box, out value) && value > 0 && value <= 1_000_000;

    private static bool ReadTolerance(TextBox box, out double value) =>
        ReadNumber(box, out value) && value >= 0 && value <= 1_000_000;

    private static bool ReadTeeth(TextBox box, int maximum, out int teeth) =>
        GearNumbers.TryReadTeeth(box.Text, maximum, out teeth);

    private void Measure_Click(object sender, RoutedEventArgs e)
    {
        _measurement = null;
        if (!ReadTeeth(MeasureTeeth, WorkshopEngine.MaximumGearTeeth, out int teeth))
            MeasureError.Text = L("Diş sayısı için sadece rakam kullanın (3–2000).", "Enter 3–2000 teeth using digits only.");
        else if (!ReadPositive(MeasureDiameter, out double diameter) || WorkshopEngine.EstimateModule(teeth, diameter) == 0)
            MeasureError.Text = L("Dış çap 0 mm’den büyük ve en fazla 1000000 mm olmalı.", "Enter a positive diameter up to 1000000 mm.");
        else if (!ReadTolerance(MeasureTolerance, out double tolerance))
            MeasureError.Text = L("Çap toleransı 0–1000000 mm arasında olmalı.", "Enter a tolerance from 0 to 1000000 mm.");
        else if (!ReadPositive(MeasureAngle, out double angle) || angle >= WorkshopEngine.MaximumPressureAngle)
            MeasureError.Text = L("Basınç açısı 0°’den büyük ve 45°’den küçük olmalı.", "Enter a pressure angle above 0° and below 45°.");
        else
        {
            MeasureError.Text = "";
            _measurement = new(teeth, diameter, tolerance, angle);
        }
        RefreshMeasurements();
    }

    private void RefreshMeasurements()
    {
        ModuleCandidate? selected = (ModuleGrid.SelectedItem as ModuleRow)?.Candidate;
        MeasureSummary.Text = "";
        if (_measurement is not MeasureRequest m)
        {
            ModuleGrid.ItemsSource = null;
            return;
        }
        var rows = WorkshopEngine.Measure(m.Teeth, m.Diameter, m.Tolerance).Select(candidate => new ModuleRow(
            candidate, F(candidate.Module), F(candidate.Diameter), F(candidate.Error), MatchText(candidate.WithinTolerance))).ToList();
        ModuleGrid.ItemsSource = rows;
        ModuleGrid.SelectedItem = rows.Find(row => row.Candidate == selected) ?? rows.FirstOrDefault();
        string estimate = F(WorkshopEngine.EstimateModule(m.Teeth, m.Diameter));
        MeasureSummary.Text = L($"Standart, profil kaydırmasız dış düz dişli · Tahmini modül {estimate} mm. Δ = beklenen çap − ölçülen çap.",
            $"Standard unshifted external spur gear · Estimated module {estimate} mm. Δ = expected diameter − measured diameter.");
        if (!rows.Any(row => row.Candidate.WithinTolerance))
            MeasureSummary.Text += L(" Listelenen modüller tolerans dışında.", " The listed modules are outside the tolerance.");
    }

    private WorkshopKind SelectedKind => (WorkshopKind)Math.Max(0, PlanKind.SelectedIndex);
    private string KindName(WorkshopKind kind) => kind switch
    {
        WorkshopKind.ExternalSpur => L("Dış düz dişli", "External spur"),
        WorkshopKind.InternalSpur => L("İç düz dişli", "Internal spur"),
        WorkshopKind.ParallelHelical => L("Paralel helisel", "Parallel helical"),
        WorkshopKind.StraightBevel => L("Düz konik", "Straight bevel"),
        _ => ""
    };

    private void PlanKindChanged(object sender, SelectionChangedEventArgs e)
    {
        if (!_ready || _refreshingLanguage)
            return;
        _plan = null;
        _pairs.Clear();
        PlanError.Text = "";
        PlanArrangementAngle.Text = SelectedKind == WorkshopKind.StraightBevel ? "90" : "25";
        UpdatePlannerLabels();
        RefreshPairs();
    }

    private void UpdatePlannerLabels()
    {
        WorkshopKind kind = SelectedKind;
        PlanAdjustments.Visibility = kind == WorkshopKind.ExternalSpur ? Visibility.Visible : Visibility.Collapsed;
        ArrangementPanel.Visibility = kind is WorkshopKind.ParallelHelical or WorkshopKind.StraightBevel ? Visibility.Visible : Visibility.Collapsed;
        PinionRight.Visibility = kind == WorkshopKind.ParallelHelical ? Visibility.Visible : Visibility.Collapsed;
        ArrangementLabel.Content = kind == WorkshopKind.StraightBevel ? L("Mil açısı Σ (°)", "Shaft angle Σ (°)") : L("Helis açısı |β| (°)", "Helix angle |β| (°)");
        ModuleLabel.Content = kind switch
        {
            WorkshopKind.ParallelHelical => L("Normal modül (mm)", "Normal module (mm)"),
            WorkshopKind.StraightBevel => L("Dış modül (mm)", "Outer module (mm)"),
            _ => T("Module")
        };
        DistanceLabel.Content = kind == WorkshopKind.StraightBevel ? L("Dış koni R (mm)", "Outer cone R (mm)") : T("CenterDistance");
        PlanHint.Text = kind switch
        {
            WorkshopKind.ExternalSpur => L("Çarkta x₂ = −x₁. Merkez mesafesi sabit kalır. Her dişli j/2 inceltilir.",
                "Wheel shift x₂ = −x₁. Center distance is unchanged. Each tooth is thinned by j/2."),
            WorkshopKind.InternalSpur => L("Pinyon ve iç çember. a = m(z₂ − z₁)/2. Diş girişimi ayrıca denetlenmelidir.",
                "Pinion and internal ring. a = m(z₂ − z₁)/2. Check tooth interference separately."),
            WorkshopKind.ParallelHelical => L("Profil kaydırmasız, paralel miller. Eşit büyüklükte ters yönlü helisler; mₜ = mₙ/cos β.",
                "Unshifted, parallel shafts. Equal and opposite helix hands; mₜ = mₙ/cos β."),
            _ => L("Kesişen miller ve düz konik dişliler. Hedef uzunluk tepe noktasından dış bölüm dairesine koni mesafesidir.",
                "Intersecting shafts and straight bevel gears. The target is the cone distance from the apex to the outer pitch circle.")
        };
    }

    private void Plan_Click(object sender, RoutedEventArgs e)
    {
        PlanError.Text = "";
        WorkshopKind kind = SelectedKind;
        double arrangement = 0;
        double shift = 0, backlash = 0;
        bool validArrangement =
            kind is WorkshopKind.ExternalSpur or WorkshopKind.InternalSpur ||
            (ReadPositive(PlanArrangementAngle, out arrangement) && arrangement >= WorkshopEngine.MinimumArrangementAngle &&
                arrangement <= (kind == WorkshopKind.ParallelHelical ? 60 : 90));
        if (!ReadNumber(PlanModule, out double module) || module is < WorkshopEngine.MinimumModule or > WorkshopEngine.MaximumModule ||
            !ReadPositive(PlanAngle, out double angle) || angle >= WorkshopEngine.MaximumPressureAngle ||
            !ReadPositive(PlanDistance, out double distance) ||
            !ReadPositive(PlanRatio, out double ratio) ||
            !ReadTolerance(PlanDistanceTolerance, out double distanceTolerance) ||
            !ReadTolerance(PlanRatioTolerance, out double ratioTolerance) ||
            !ReadTeeth(PlanMin, 300, out int min) ||
            !ReadTeeth(PlanMax, 300, out int max) || min > max ||
            (kind == WorkshopKind.InternalSpur && min == max) || !validArrangement)
        {
            _plan = null;
            _pairs.Clear();
            PlanError.Text = L("Modül 0,000001–10.000 mm, diş aralığı 3–300 olmalı. Pozitif hedef mesafe ve oran ile sıfır veya pozitif tolerans girin. Basınç açısı 0° ile 45° arasında, helis açısı 0,01°–60° ve mil açısı 0,01°–90° olmalı.",
                "Enter a 0.000001–10,000 mm module, a 3–300 tooth range, positive distance and ratio targets and nonnegative tolerances. Pressure angle must be between 0° and 45°, helix angle 0.01°–60°, and shaft angle 0.01°–90°.");
        }
        else
        {
            if (kind == WorkshopKind.ExternalSpur && (!ReadNumber(PlanShift, out shift) ||
                !ReadNumber(PlanBacklash, out backlash) || !SpurPair.validAdjustment(module, shift, backlash)))
            {
                ClearPlan();
                PlanError.Text = L("Kaydırma −0,5 ile 0,5 arasında, boşluk 0 ≤ j < πm olmalı.",
                    "Shift must be −0.5 to 0.5 and backlash 0 ≤ j < πm.");
                return;
            }
            _plan = new(kind, module, angle, arrangement, PinionRight.IsChecked == true, distance, ratio,
                distanceTolerance, ratioTolerance, min, max, shift, backlash);
            _pairs = WorkshopEngine.Plan(kind, module, arrangement, distance, ratio, distanceTolerance, ratioTolerance, min, max, angle, shift, backlash);
        }
        RefreshPairs();
    }

    private void RefreshPairs()
    {
        PairCandidate? selected = (PairGrid.SelectedItem as PairRow)?.Candidate;
        if (PairGrid.Columns.Count > 3)
            PairGrid.Columns[3].Header = SelectedKind == WorkshopKind.StraightBevel ? L("R (mm)", "R (mm)") : "a (mm)";
        var rows = _pairs.Select(candidate => new PairRow(candidate, candidate.Teeth1, candidate.Teeth2, F(candidate.Ratio),
            F(candidate.Distance), F(candidate.RatioError), F(candidate.DistanceError), MatchText(candidate.WithinTolerance))).ToList();
        PairGrid.ItemsSource = rows;
        PairGrid.SelectedItem = rows.Find(row => row.Candidate == selected) ?? rows.FirstOrDefault();
        if (_plan is not null && rows.Count == 0)
        {
            PlanSummary.Text = L("Bu aralıkta çizilebilir bir çift yok. Diş sayısı aralığını veya basınç açısını değiştirin.",
                "No drawable pair in this range. Change the tooth range or pressure angle.");
            PairSave.IsEnabled = PairImport1.IsEnabled = PairImport2.IsEnabled = false;
            PairDetails.Text = "";
            return;
        }
        PlanSummary.Text = _plan is null ? "" : rows.Any(row => row.Candidate.WithinTolerance)
            ? L("Her iki toleransa uyan çiftler önce gösterilir. Δ = hesaplanan − hedef. En iyi 30 aday.",
                "Pairs within both tolerances are listed first. Δ = calculated − target. Top 30 candidates.")
            : L("İki toleransı birden karşılayan çift yok. En yakın adaylar gösteriliyor.",
                "No pair meets both tolerances. Showing the closest candidates.");
        if (_plan is not null)
            PlanSummary.Text += L(" Adaylar nominal geometriye göre sıralanır. Diş girişimi, kavrama ve taşıma kapasitesi ayrıca doğrulanmalıdır.",
                "Candidates are ranked by nominal geometry. Verify tooth interference, mesh and load capacity separately.");
    }

    private string MatchText(bool matches) => matches ? L("Uygun", "Within") : L("Dışında", "Outside");

    private void ModuleSelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        WorkshopJob? job = SelectedMeasurement();
        MeasureImport.IsEnabled = MeasureSave.IsEnabled = job is not null && WorkshopEngine.IsValidJob(job);
        if (job is not null) MeasureError.Text = MeasureSave.IsEnabled ? "" : ProfileWarning;
    }

    private string ProfileWarning => L("Diş yanakları çakışıyor. Diş sayısını veya basınç açısını değiştirin.",
        "Tooth flanks overlap. Change the tooth count or pressure angle.");

    private void PairSelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        WorkshopJob? job = SelectedPair();
        PairSave.IsEnabled = job is not null && WorkshopEngine.IsValidJob(job);
        if (job is not null) PlanError.Text = PairSave.IsEnabled ? "" : ProfileWarning;
        PairImport1.IsEnabled = PairImport2.IsEnabled = PairSave.IsEnabled;
        PairDetails.Text = "";
        if (PairGrid.SelectedItem is not PairRow row || _plan is not PlanRequest plan)
            return;
        var candidate = row.Candidate;
        PairDetails.Text = $"d₁ = {F(candidate.PitchDiameter1)} mm   d₂ = {F(candidate.PitchDiameter2)} mm";
        if (candidate.ConeAngle1.HasValue && candidate.ConeAngle2.HasValue)
            PairDetails.Text += $"   δ₁ = {F(candidate.ConeAngle1.Value)}°   δ₂ = {F(candidate.ConeAngle2.Value)}°";
        if (plan.Kind == WorkshopKind.ParallelHelical)
            PairDetails.Text += plan.PinionRight
                ? L("   Pinyon sağ / Çark sol", "   Right pinion / Left gear")
                : L("   Pinyon sol / Çark sağ", "   Left pinion / Right gear");
    }

    private WorkshopJob? SelectedMeasurement() =>
        _measurement is MeasureRequest m && ModuleGrid.SelectedItem is ModuleRow row
            ? new(1, WorkshopKind.ExternalSpur, row.Candidate.Module, m.Teeth, null, m.Angle, null, false, m.Diameter, m.Tolerance)
            : null;

    private WorkshopJob? SelectedPair() =>
        _plan is PlanRequest p && PairGrid.SelectedItem is PairRow row
            ? new(p.Shift == 0 && p.Backlash == 0 ? 1 : 2, p.Kind, p.Module, row.Teeth1, row.Teeth2, p.Angle,
                p.Kind is WorkshopKind.ParallelHelical or WorkshopKind.StraightBevel ? p.Arrangement : null,
                p.Kind == WorkshopKind.ParallelHelical && p.PinionRight,
                TargetDistance: p.Distance, TargetRatio: p.Ratio,
                DistanceTolerance: p.DistanceTolerance, RatioTolerance: p.RatioTolerance, ProfileShift: p.Shift, Backlash: p.Backlash)
            : null;

    private void Import(WorkshopJob? job, bool second = false)
    {
        if (job is not null && WorkshopEngine.GearForJob(job, second) is GearInput gear)
            ImportRequested?.Invoke(this, gear);
    }

    private void MeasureImport_Click(object sender, RoutedEventArgs e) => Import(SelectedMeasurement());
    private void PairImport1_Click(object sender, RoutedEventArgs e) => Import(SelectedPair());
    private void PairImport2_Click(object sender, RoutedEventArgs e) => Import(SelectedPair(), true);
    private void ImportA_Click(object sender, RoutedEventArgs e) => Import(_jobA);
    private void ImportB_Click(object sender, RoutedEventArgs e) => Import(_jobB);
    private void ImportA2_Click(object sender, RoutedEventArgs e) => Import(_jobA, true);
    private void ImportB2_Click(object sender, RoutedEventArgs e) => Import(_jobB, true);

    private const string JobExtension = ".gearjob";
    private string JobFilter => L("Dişli Atölyesi kaydı (*.gearjob)|*.gearjob", "Gear workshop job (*.gearjob)|*.gearjob");

    internal void Save(WorkshopJob? job, TextBlock feedback)
    {
        if (job is null)
            return;
        var dialog = new SaveFileDialog
        {
            Filter = JobFilter, DefaultExt = JobExtension, AddExtension = true, OverwritePrompt = true,
            FileName = "gear-job.gearjob"
        };
        if (dialog.ShowDialog(Window.GetWindow(this)) != true)
            return;
        try
        {
            WorkshopEngine.WriteJob(dialog.FileName, job);
            feedback.Text = L("Kayıt kaydedildi.", "Job saved.");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or InvalidDataException)
        {
            feedback.Text = L("Kayıt kaydedilemedi. Dosya yolunu ve yazma izinlerini kontrol edin.",
                "Could not save the job. Check the path and write permissions.");
        }
    }

    private void MeasureSave_Click(object sender, RoutedEventArgs e) => Save(SelectedMeasurement(), MeasureError);
    private void PairSave_Click(object sender, RoutedEventArgs e) => Save(SelectedPair(), PlanError);
    private void SaveCurrent_Click(object sender, RoutedEventArgs e) => Save(_jobA, CompareError);
    private void OpenA_Click(object sender, RoutedEventArgs e) => OpenJob(true);
    private void OpenB_Click(object sender, RoutedEventArgs e) => OpenJob(false);

    private void OpenJob(bool baseline)
    {
        var dialog = new OpenFileDialog { Filter = JobFilter, DefaultExt = JobExtension, CheckFileExists = true };
        if (dialog.ShowDialog(Window.GetWindow(this)) == true)
            LoadJob(dialog.FileName, baseline);
    }

    internal void LoadJob(string path, bool baseline)
    {
        try
        {
            WorkshopJob job = WorkshopEngine.ReadJob(path);
            if (baseline)
            {
                _jobA = job;
                _jobAPath = path;
                _jobAIsCurrent = false;
            }
            else
            {
                _jobB = job;
                _jobBPath = path;
            }
            CompareError.Text = "";
            RefreshComparison();
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException or InvalidDataException)
        {
            CompareError.Text = L("Dosya açılamadı veya kayıt biçimi desteklenmiyor.", "The file could not be opened or the job format is unsupported.");
        }
    }

    private void RefreshComparison()
    {
        JobAName.Text = _jobAIsCurrent ? L($"Tek Dişli’den kopya (z={_jobA?.Teeth1})", $"Single Gear snapshot (z={_jobA?.Teeth1})")
            : Path.GetFileName(_jobAPath) ?? "—";
        JobBName.Text = Path.GetFileName(_jobBPath) ?? "—";
        JobAImport.IsEnabled = _jobA is not null;
        JobBImport.IsEnabled = _jobB is not null;
        JobA2Import.Visibility = _jobA?.Teeth2.HasValue == true ? Visibility.Visible : Visibility.Collapsed;
        JobB2Import.Visibility = _jobB?.Teeth2.HasValue == true ? Visibility.Visible : Visibility.Collapsed;
        CurrentSave.IsEnabled = _jobAIsCurrent;
        CompareSummary.Text = _jobA is not null && _jobB is not null
            ? L("Fark = B − A. Boş alanlar o kayıtta bulunmayan ölçülerdir.", "Difference = B − A. A dash marks a measurement unavailable in that job.")
            : L("İki kayıt seçerek değerlerin farkını görün.", "Select two jobs to see the differences between values.");
        if (_jobA is null && _jobB is null)
        {
            CompareGrid.ItemsSource = null;
            return;
        }
        var a = _jobA;
        var b = _jobB;
        var pa = JobPair(a);
        var pb = JobPair(b);
        var rows = new List<CompareRow> { new(T("GearType"), JobType(a), JobType(b), "—") };
        void Add(string label, double? first, double? second)
        {
            if (first.HasValue || second.HasValue)
                rows.Add(new(label, NumberOrDash(first), NumberOrDash(second),
                    NumberOrDash(first.HasValue && second.HasValue ? second.Value - first.Value : null)));
        }
        Add(T("Module"), a?.Module, b?.Module);
        Add(T("PressureAngle"), a?.PressureAngle, b?.PressureAngle);
        if (a?.Version == 2 || b?.Version == 2)
        {
            Add(T("Shift"), a?.ProfileShift, b?.ProfileShift);
            Add(T("Backlash"), a?.Backlash, b?.Backlash);
        }
        Add("z₁", a?.Teeth1, b?.Teeth1);
        Add("z₂", a?.Teeth2, b?.Teeth2);
        var (a1, a2) = JobGeometry(a);
        var (b1, b2) = JobGeometry(b);
        Add(L("Bölüm çapı d₁ (mm)", "Pitch diameter d₁ (mm)"), a1?.PitchDiameter, b1?.PitchDiameter);
        Add(L("Diş üstü çapı da₁ (mm)", "Tip diameter da₁ (mm)"), a1?.OuterDiameter, b1?.OuterDiameter);
        Add(L("Diş dibi çapı df₁ (mm)", "Root diameter df₁ (mm)"), a1?.RootDiameter, b1?.RootDiameter);
        Add(L("Temel çap db₁ (mm)", "Base diameter db₁ (mm)"), a1?.BaseDiameter, b1?.BaseDiameter);
        Add(L("Bölüm çapı d₂ (mm)", "Pitch diameter d₂ (mm)"), a2?.PitchDiameter, b2?.PitchDiameter);
        Add(L("Diş üstü çapı da₂ (mm)", "Tip diameter da₂ (mm)"), a2?.OuterDiameter, b2?.OuterDiameter);
        Add(L("Diş dibi çapı df₂ (mm)", "Root diameter df₂ (mm)"), a2?.RootDiameter, b2?.RootDiameter);
        Add(L("Temel çap db₂ (mm)", "Base diameter db₂ (mm)"), a2?.BaseDiameter, b2?.BaseDiameter);
        Add(T("Ratio"), pa?.Ratio, pb?.Ratio);
        Add(T("CenterDistance"), a?.Kind == WorkshopKind.StraightBevel ? null : pa?.Distance, b?.Kind == WorkshopKind.StraightBevel ? null : pb?.Distance);
        Add(L("Dış koni mesafesi (mm)", "Outer cone distance (mm)"), a?.Kind == WorkshopKind.StraightBevel ? pa?.Distance : null,
            b?.Kind == WorkshopKind.StraightBevel ? pb?.Distance : null);
        Add(L("Hedef merkez mesafesi (mm)", "Target center distance (mm)"), a?.Kind == WorkshopKind.StraightBevel ? null : a?.TargetDistance,
            b?.Kind == WorkshopKind.StraightBevel ? null : b?.TargetDistance);
        Add(L("Hedef dış koni mesafesi (mm)", "Target outer cone distance (mm)"), a?.Kind == WorkshopKind.StraightBevel ? a.TargetDistance : null,
            b?.Kind == WorkshopKind.StraightBevel ? b.TargetDistance : null);
        Add(L("Hedef oran", "Target ratio"), a?.TargetRatio, b?.TargetRatio);
        Add(T("DistanceTolerance"), a?.DistanceTolerance, b?.DistanceTolerance);
        Add(T("RatioTolerance"), a?.RatioTolerance, b?.RatioTolerance);
        Add(L("Helis açısı β₁ (°)", "Helix angle β₁ (°)"), HelixAngle(a1), HelixAngle(b1));
        Add(L("Helis açısı β₂ (°)", "Helix angle β₂ (°)"), HelixAngle(a2), HelixAngle(b2));
        Add(L("Mil açısı (°)", "Shaft angle (°)"), a?.Kind == WorkshopKind.StraightBevel ? a.ArrangementAngle : null,
            b?.Kind == WorkshopKind.StraightBevel ? b.ArrangementAngle : null);
        Add("δ₁ (°)", ConeAngle(a1), ConeAngle(b1));
        Add("δ₂ (°)", ConeAngle(a2), ConeAngle(b2));
        Add(L("Diş genişliği (mm)", "Face width (mm)"), a?.SingleGear?.Width, b?.SingleGear?.Width);
        Add(L("Mil deliği çapı (mm)", "Bore diameter (mm)"), ShaftGear(a)?.Bore, ShaftGear(b)?.Bore);
        Add(L("Kama genişliği (mm)", "Keyway width (mm)"), ShaftGear(a)?.KeywayWidth, ShaftGear(b)?.KeywayWidth);
        Add(L("Kama derinliği (mm)", "Keyway depth (mm)"), ShaftGear(a)?.KeywayDepth, ShaftGear(b)?.KeywayDepth);
        Add(L("Boru dış çapı (mm)", "Pipe outer diameter (mm)"),
            a?.SingleGear is { Type: GearType.Internal } internalA ? internalA.PipeDiameter : null,
            b?.SingleGear is { Type: GearType.Internal } internalB ? internalB.PipeDiameter : null);
        Add(T("Diameter"), a?.MeasuredDiameter, b?.MeasuredDiameter);
        Add(T("MeasurementTolerance"), a?.MeasurementTolerance, b?.MeasurementTolerance);
        static ModuleCandidate? Measured(WorkshopJob? job) =>
            job is { MeasuredDiameter: double diameter, MeasurementTolerance: double tolerance }
                ? WorkshopEngine.Measurement(job.Module, job.Teeth1, diameter, tolerance) : null;
        var ma = Measured(a);
        var mb = Measured(b);
        if (ma != null || mb != null)
        {
            Add(L("Beklenen − ölçülen çap (mm)", "Expected − measured diameter (mm)"), ma?.Error, mb?.Error);
            rows.Add(new(L("Ölçüm toleransı", "Measurement tolerance"),
                ma == null ? "—" : MatchText(ma.WithinTolerance),
                mb == null ? "—" : MatchText(mb.WithinTolerance), "—"));
        }
        CompareGrid.ItemsSource = rows;
    }

    private static PairCandidate? JobPair(WorkshopJob? job) => job is { Teeth2: int second }
        ? WorkshopEngine.Geometry(job.Kind, job.Module, job.Teeth1, second, job.ArrangementAngle ?? 0)
        : null;

    private string JobType(WorkshopJob? job) => job switch
    {
        null => "—",
        { SingleGear.Type: GearType.Helical } => L("Helisel dişli", "Helical gear"),
        { SingleGear.Type: GearType.Internal } => L("İç dişli", "Internal gear"),
        { SingleGear.Type: GearType.Bevel } => L("Konik dişli", "Bevel gear"),
        _ => KindName(job.Kind)
    };

    private static (GearData? First, GearData? Second) JobGeometry(WorkshopJob? job)
    {
        if (job == null) return (null, null);
        if (job is { Kind: WorkshopKind.ExternalSpur, Teeth2: int z2 })
        {
            var pair = SpurPair.spurGeometry(job.Module, job.Teeth1, z2, job.PressureAngle, job.ProfileShift, job.Backlash);
            // Comparison needs reference diameters only. Import still builds the CAD profile.
            static GearData Diameters(double d, double da, double df, double db) => new()
            {
                Type = GearType.Spur, PitchDiameter = d, OuterDiameter = da, RootDiameter = df, BaseDiameter = db
            };
            return (Diameters(pair.d1, pair.da1, pair.df1, pair.db1),
                Diameters(pair.d2, pair.da2, pair.df2, pair.db2));
        }
        GearData? Read(bool second) => WorkshopEngine.GearForJob(job, second) is GearInput gear
            ? GearEngine.Calculate(gear) : null;
        return (Read(false), Read(true));
    }

    private static GearInput? ShaftGear(WorkshopJob? job) =>
        job?.SingleGear is { Type: not GearType.Internal } gear ? gear : null;

    private static double? HelixAngle(GearData? gear) =>
        gear is { Type: GearType.Helical or GearType.Internal } ? gear.HelixAngle : null;

    private static double? ConeAngle(GearData? gear) => gear is { Type: GearType.Bevel } ? gear.BevelPitchAngle : null;

    private bool _refreshingLanguage;

    internal WorkshopJob? ShelfSelection => WorkshopTabs.SelectedIndex switch
    {
        0 => SelectedMeasurement(),
        1 => SelectedPair(),
        _ => _jobA
    };

    internal void ShowProject(WorkshopJob job, string title, bool baseline)
    {
        if (baseline) { _jobA = job; _jobAPath = title; _jobAIsCurrent = false; }
        else { _jobB = job; _jobBPath = title; }
        CompareError.Text = "";
        WorkshopTabs.SelectedIndex = 2;
        RefreshComparison();
    }

    private void RefreshLanguage()
    {
        PlanAdjustments.Header = L("İleri ayarlar · x₁ pinyon profil kaydırmasıdır", "Advanced · x₁ is the pinion profile shift");
        ShelfSave.Content = L("Projeye kaydet", "Save project");
        ManageProjects.Content = L("Kayıtları yönet", "Manage records");
        OpenSpeedCalculator.Content = L("Devir Hesaplayıcı", "Speed Calculator");
        ShelfA.Content = L("A’ya aç", "Open A");
        ShelfB.Content = L("B’ye aç", "Open B");
        ShelfTitle.ToolTip = L("Proje adı", "Project name");
        System.Windows.Automation.AutomationProperties.SetName(ShelfTitle, L("Proje adı", "Project name"));
        System.Windows.Automation.AutomationProperties.SetName(ShelfList, L("Projeler", "Projects"));
        _refreshingLanguage = true;
        int previousKind = Math.Max(0, PlanKind.SelectedIndex);
        PlanKind.ItemsSource = Enum.GetValues<WorkshopKind>().Select(KindName).ToArray();
        PlanKind.SelectedIndex = previousKind;
        _refreshingLanguage = false;

        MeasureTab.Header = L("Ölçüden Tanı", "Identify from measurements");
        PlanTab.Header = L("Çift Seç", "Select a pair");
        CompareTab.Header = L("Kayıtları Karşılaştır", "Compare jobs");
        ApplyText(WorkshopTabs);

        SetColumns(ModuleGrid, (T("Module"), nameof(ModuleRow.Module)), (L("Beklenen çap", "Expected diameter"), nameof(ModuleRow.Diameter)),
            ("Δ (mm)", nameof(ModuleRow.Error)), (L("Tolerans", "Tolerance"), nameof(ModuleRow.Status)));
        SetColumns(PairGrid, ("z₁", nameof(PairRow.Teeth1)), ("z₂", nameof(PairRow.Teeth2)), ("i", nameof(PairRow.Ratio)),
            ("a (mm)", nameof(PairRow.Distance)), ("Δi", nameof(PairRow.RatioError)),
            ("Δ (mm)", nameof(PairRow.DistanceError)), (L("Tolerans", "Tolerance"), nameof(PairRow.Status)));
        SetColumns(CompareGrid, (L("Ölçü", "Measurement"), nameof(CompareRow.Label)), ("A", nameof(CompareRow.A)),
            ("B", nameof(CompareRow.B)), ("Δ", nameof(CompareRow.Delta)));

        MeasureError.Text = PlanError.Text = CompareError.Text = "";
        UpdatePlannerLabels();
        RefreshMeasurements();
        RefreshPairs();
        RefreshComparison();
    }

    private void ApplyText(DependencyObject node)
    {
        if (node is FrameworkElement { Tag: string key })
        {
            if (node is TextBlock text)
                text.Text = T(key);
            else if (node is ContentControl control)
                control.Content = T(key);
        }
        foreach (object child in LogicalTreeHelper.GetChildren(node))
        {
            if (child is DependencyObject childNode)
                ApplyText(childNode);
        }
    }

    private static void SetColumns(DataGrid grid, params (string Label, string Property)[] columns)
    {
        grid.Columns.Clear();
        foreach (var (label, property) in columns)
        {
            grid.Columns.Add(new DataGridTextColumn
            {
                Header = label,
                Binding = new Binding(property),
                Width = new DataGridLength(1, DataGridLengthUnitType.Star),
                MinWidth = Math.Max(72, label.Length * 8 + 26)
            });
        }
    }

    private string T(string key) => key switch
    {
        "MeasureTitle" => L("Dış düz dişliyi ölç", "Measure an external spur gear"),
        "MeasureHint" => L("Gerçek dış çapı ölçün. Bu tahmin profil kaydırmasız, tam diş yüksekliğinde dış düz dişli içindir. Basınç açısını çizimden veya katalogdan doğrulayın.",
            "Measure the true outside diameter. This estimate assumes an unshifted full-depth external spur gear. Verify the pressure angle from the drawing or catalog."),
        "Teeth" => L("Diş sayısı z", "Tooth count z"),
        "Diameter" => L("Ölçülen dış çap (mm)", "Measured outside diameter (mm)"),
        "MeasurementTolerance" => L("Çap toleransı ± (mm)", "Diameter tolerance ± (mm)"),
        "PressureAngle" => L("Basınç açısı (°)", "Pressure angle (°)"),
        "FindModules" => L("Modül adaylarını bul", "Find module candidates"),
        "ModuleResults" => L("Modül adayları", "Module candidates"),
        "ImportGear" => L("Tek dişliye aktar", "Open in Single Gear"),
        "SaveJob" => L("Kaydı dosyaya yaz", "Save job file"),
        "PlanTitle" => L("Dişli çifti hedefi", "Gear pair target"),
        "GearType" => L("Dişli tipi", "Gear type"),
        "Shift" => L("Profil kaydırma x₁", "Profile shift x₁"),
        "Backlash" => L("Çift boşluğu j (mm)", "Pair backlash j (mm)"),
        "Module" => L("Modül (mm)", "Module (mm)"),
        "CenterDistance" => L("Merkez a (mm)", "Center a (mm)"),
        "DistanceTolerance" => L("Mesafe ± (mm)", "Distance ± (mm)"),
        "Ratio" => L("Oran z₂ / z₁", "Ratio z₂ / z₁"),
        "RatioTolerance" => L("Oran toleransı ±", "Ratio tolerance ±"),
        "MinTeeth" => L("En az diş", "Min. teeth"),
        "MaxTeeth" => L("En çok diş", "Max. teeth"),
        "PinionRight" => L("Pinyon sağ helis", "Right-hand pinion"),
        "FindPairs" => L("Çiftleri hesapla", "Calculate pairs"),
        "PairResults" => L("Dişli çiftleri", "Gear pairs"),
        "ImportPinion" => L("Pinyonu aç", "Open pinion"),
        "ImportGear2" => L("Çarkı aç", "Open gear"),
        "CompareTitle" => L("Karşılaştırılacak kayıtlar", "Jobs to compare"),
        "CompareHint" => L("Kaydettiğiniz iki .gearjob dosyasını seçin. Tek dişli ekranından geçerli tasarımı A olarak da kullanabilirsiniz.",
            "Choose two saved .gearjob files. You can also use the current Single Gear design as job A."),
        "OpenA" => L("A kaydını aç", "Open job A"),
        "OpenB" => L("B kaydını aç", "Open job B"),
        "ImportA" => L("A dişlisini aç", "Open gear A"),
        "ImportB" => L("B dişlisini aç", "Open gear B"),
        "ImportA2" => L("A çarkını aç", "Open gear A₂"),
        "ImportB2" => L("B çarkını aç", "Open gear B₂"),
        "SaveCurrent" => L("A tasarımını kaydet", "Save design A"),
        "CompareResults" => L("Ölçü farkları", "Measurement differences"),
        _ => key
    };
}
