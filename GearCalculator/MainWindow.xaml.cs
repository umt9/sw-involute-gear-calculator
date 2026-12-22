using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Shapes;
using Microsoft.Win32;
using Path = System.Windows.Shapes.Path;

namespace GearCalculator;

public partial class MainWindow : Window
{
    private GearData? previewGear;
    private GearInput? previewInput;
    private bool isLightTheme;
    private bool initializing = true;
    private double zoom = 1;
    private bool IsTurkish => cmbLanguage.SelectedIndex == 1;
    private CultureInfo DisplayCulture => CultureInfo.GetCultureInfo(IsTurkish ? "tr-TR" : "en-US");

    public MainWindow()
    {
        InitializeComponent();
        InstallInputBounds();
        SourceInitialized += (_, _) => MatchTitleBar();
        ApplyTheme();
        foreach (TextBox input in new[] { txtModule, txtTeeth, txtPressure, txtWidth, txtHelixAngle,
                     txtBevel, txtBore, txtKeyWidth, txtKeyDepth, txtPipeDia, txtShift, txtBacklash })
            input.TextChanged += Input_Changed;
        WorkshopPane.ImportRequested += ImportGear;
        initializing = false;
        ApplyLanguage();
        UpdateGearFields();
        OpenWorkshop(false);
        EnableRotation();
        Loaded += (_, _) => ShowMechanisms();
        Closed += (_, _) => mechanismView?.Dispose();
        Loaded += (_, _) => StartDrafts(System.IO.Path.Combine(
            Environment.GetCommandLineArgs().Skip(1).Contains("--portable")
                ? AppContext.BaseDirectory
                : Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "DisliAtolyesi", "single-v1"));
    }

    private string T(string turkish, string english) => IsTurkish ? turkish : english;
    private string N(double value) => GearNumbers.Display(value, DisplayCulture);

    private void BtnTheme_Click(object sender, RoutedEventArgs e)
    {
        isLightTheme = !isLightTheme;
        ApplyTheme();
        SyncMechanismTheme();
        RenderPreview();
    }

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

    private void MatchTitleBar()
    {
        var hwnd = new System.Windows.Interop.WindowInteropHelper(this).Handle;
        if (hwnd == IntPtr.Zero || !OperatingSystem.IsWindowsVersionAtLeast(10,0,17763)) return;
        int dark = isLightTheme ? 0 : 1;
        _ = DwmSetWindowAttribute(hwnd, OperatingSystem.IsWindowsVersionAtLeast(10,0,18985) ? 20 : 19, ref dark, sizeof(int));
    }

    private void ApplyTheme()
    {
        MatchTitleBar();
        Theme("WindowBrush", "#EEF1F4", "#202327");
        Theme("PanelBrush", "#FFFFFF", "#292D32");
        Theme("DraftBrush", "#F4F7FA", "#1B1F24");
        Theme("GridBrush", "#DCE4EB", "#303841");
        Theme("BorderBrush", "#CCD3DA", "#424951");
        Theme("HoverBrush", "#F4F7FA", "#22272E");
        Theme("MutedTextBrush", "#505D69", "#A6ADB5");
        Theme("TextBrush", "#202327", "#F2F4F6");
        Theme("AccentBrush", "#165985", "#A8DCFF");
        Theme("AccentInkBrush", "#FFFFFF", "#152531");
        Theme("WarningBrush", "#963B29", "#E8B86D");
        Theme("ProfileStrokeBrush", "#165985", "#A8DCFF");
        Theme("ProfileFillBrush", "#BCDCF3", "#354E63");
        Theme("ProfileShadowBrush", "#B5C1B9", "#424951");
        Theme("RootCircleBrush", "#813E2E", "#E8B86D");
        Theme("PitchCircleBrush", "#18473E", "#E5FCF4");
        Theme("BaseCircleBrush", "#375A81", "#B8D8FF");
        Theme("TipCircleBrush", "#66520B", "#FBE38B");
        UpdateThemeLabel();
    }

    private void Theme(string key, string light, string dark) =>
        Resources[key] = new SolidColorBrush((Color)ColorConverter.ConvertFromString(isLightTheme ? light : dark));

    private Brush BrushFor(string key) => (Brush)FindResource(key);
    private void UpdateThemeLabel() => btnTheme.Content = isLightTheme
        ? T("Koyu tema", "Dark theme") : T("Açık tema", "Light theme");

    private void SingleTab_Click(object sender, RoutedEventArgs e) => OpenWorkshop(false);
    private void WorkshopTab_Click(object sender, RoutedEventArgs e)
    {
        OpenWorkshop(true);
        if (WorkshopPane.WorkshopTabs.SelectedItem == null || WorkshopPane.WorkshopTabs.SelectedItem == WorkshopPane.MeasureTab)
            WorkshopPane.WorkshopTabs.SelectedItem = WorkshopPane.PlanTab;
    }

    private void OpenWorkshop(bool open)
    {
        MechanismPane.Visibility = Visibility.Collapsed;
        MechanismMenu.IsOpen = false;
        if (mechanismView?.CoreWebView2 is { } core)
            _ = core.ExecuteScriptAsync("window.dispatchEvent(new Event('hostpause'))");
        SetTabStyle(btnMechanisms, !open);
        SetTabStyle(btnPair, false);
        SetTabStyle(btnPlanet, false);
        SetTabStyle(btnMeasure, false);
        if (open) StopRotation();
        SinglePane.Visibility = open ? Visibility.Collapsed : Visibility.Visible;
        WorkshopPane.Visibility = open ? Visibility.Visible : Visibility.Collapsed;
        SetTabStyle(btnSingleTab, !open);
        SetTabStyle(btnWorkshopTab, open);
    }

    private static void SetTabStyle(Button button, bool active)
    {
        button.SetResourceReference(Control.BackgroundProperty, active ? "HoverBrush" : "WindowBrush");
        button.SetResourceReference(Control.BorderBrushProperty, active ? "AccentBrush" : "BorderBrush");
        AutomationProperties.SetItemStatus(button, active ? "Selected / Seçili" : "");
    }

    private void ImportGear(object? sender, GearInput gear)
    {
        ResetInputs();
        cmbGearType.SelectedIndex = (int)gear.Type;
        string Exact(double value) => value.ToString("R", DisplayCulture);
        string Optional(double value) => value == 0 ? "" : Exact(value);

        txtModule.Text = Exact(gear.Module);
        txtTeeth.Text = gear.Teeth.ToString(DisplayCulture);
        txtPressure.Text = Exact(gear.PressureAngle);
        txtShift.Text = Exact(gear.ProfileShift);
        txtBacklash.Text = Exact(gear.Backlash);
        txtWidth.Text = Optional(gear.Width);
        txtBore.Text = Optional(gear.Bore);
        txtKeyWidth.Text = Optional(gear.KeywayWidth);
        txtKeyDepth.Text = Optional(gear.KeywayDepth);
        txtPipeDia.Text = Optional(gear.PipeDiameter);
        txtHelixAngle.Text = gear.Type == GearType.Helical ? Exact(gear.HelixAngle) : Optional(gear.HelixAngle);
        txtBevel.Text = Exact(gear.BevelPitchAngle);
        OpenWorkshop(false);
        CalculateGear();
    }

    private double ReadNumber(TextBox input, string label, bool optional = false)
    {
        if (optional && string.IsNullOrWhiteSpace(input.Text)) return 0;
        if (GearNumbers.TryRead(input.Text, out double value)) return value;
        throw new ArgumentException(T($"{label}: Geçerli bir sayı girin.", $"{label}: Enter a valid number."));
    }

    private void NumberValidationTextBox(object sender, TextCompositionEventArgs e) =>
        e.Handled = Regex.IsMatch(e.Text, "[^0-9eE.,+−-]+");

    private void TextBox_KeyDown(object sender, KeyEventArgs e)
    {
        if (e.Key != Key.Enter) return;
        e.Handled = true;
        CalculateGear();
    }

    private void cmbGearType_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (initializing) return;
        UpdateGearFields();
        InvalidateResult();
    }

    private void UpdateGearFields()
    {
        var type = (GearType)cmbGearType.SelectedIndex;
        panelHelix.Visibility = type is GearType.Helical or GearType.Internal ? Visibility.Visible : Visibility.Collapsed;
        panelPipe.Visibility = type == GearType.Internal ? Visibility.Visible : Visibility.Collapsed;
        panelShaft.Visibility = type == GearType.Internal ? Visibility.Collapsed : Visibility.Visible;
        panelBevel.Visibility = type == GearType.Bevel ? Visibility.Visible : Visibility.Collapsed;
        panelShift.Visibility = type == GearType.Spur ? Visibility.Visible : Visibility.Collapsed;
        lblShift.Text = T("Profil kaydırma x", "Profile shift x");
        lblBacklash.Text = T("Çift boşluğu j (mm)", "Pair backlash j (mm)");
        txtBacklash.ToolTip = T("Diş kalınlığından j/2 çıkarılır.", "Tooth thickness is reduced by j/2.");
        AutomationProperties.SetName(txtShift, lblShift.Text);
        AutomationProperties.SetName(txtBacklash, lblBacklash.Text);
        bool helical = type is GearType.Helical or GearType.Internal;
        lblModule.Text = helical ? T("Normal modül (mm)", "Normal module (mm)") : T("Modül (mm)", "Module (mm)");
        lblPressure.Text = helical ? T("Normal basınç açısı αₙ (°)", "Normal pressure angle αₙ (°)") :
            T("Basınç açısı α (°)", "Pressure angle α (°)");
        AutomationProperties.SetName(txtModule, lblModule.Text);
        AutomationProperties.SetName(txtPressure, lblPressure.Text);
    }

    private void cmbLanguage_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (initializing) return;
        if (mechanismView?.CoreWebView2 is { } core)
        {
            if (MessageBox.Show(this, T("Dil değişirse mekanizma ekranı yeniden yüklenir ve kaydedilmemiş girdiler kaybolabilir. Devam edilsin mi?",
                "Changing language reloads the mechanisms view and can discard unsaved inputs. Continue?"),
                "Dişli Atölyesi", MessageBoxButton.YesNo, MessageBoxImage.Question, MessageBoxResult.No) != MessageBoxResult.Yes)
            {
                initializing = true;
                cmbLanguage.SelectedIndex = IsTurkish ? 0 : 1;
                initializing = false;
                return;
            }
            core.Reload();
        }
        ApplyLanguage();
    }

    private void ApplyLanguage()
    {
        btnMechanisms.Content = T("Mekanizmalar ▾", "Mechanisms ▾");
        btnPlanet.Content = T("Planet Sistemi", "Planetary gears");
        btnPair.Content = T("Dişli Çifti", "Gear pair");
        btnMeasure.Content = T("Ölçüden Tanı", "Identify gear");
        btnSettings.Content = T("⚙ Ayarlar", "⚙ Settings");
        projectsTitle.Text = T("Projelerim", "My projects");
        UpdatePlayLabel();
        panelShift.Header = T("İleri ayarlar", "Advanced settings");
        btnSingleTab.Content = T("Tek Dişli", "Single Gear");
        btnWorkshopTab.Content = T("Atölye Araçları", "Workshop Tools");
        lblMainTitle.Text = T("Dişli girdileri", "Gear inputs");
        lblGearType.Text = T("Dişli tipi", "Gear type");
        lblBasicParams.Text = T("Temel parametreler", "Basic parameters");
        UpdateGearFields();
        lblTeeth.Text = T("Diş sayısı", "Teeth count");
        lblBevel.Text = T("Bölüm konisi açısı δ (°)", "Pitch cone angle δ (°)");
        lblHelixAngle.Text = T("Helis açısı β (°) · + sağ / − sol", "Helix angle β (°) · + right / − left");
        lblWidth.Text = T("Diş genişliği B (mm)", "Face width B (mm)");
        lblPipeDetails.Text = T("Dış çeper", "Outer rim");
        lblPipeDia.Text = T("Boru dış çapı (mm)", "Pipe outer diameter (mm)");
        lblShaftDetails.Text = T("Mil deliği ve kama", "Bore and keyway");
        lblBore.Text = T("Mil deliği çapı (mm)", "Bore diameter (mm)");
        lblKeyWidth.Text = T("Kama genişliği (mm)", "Keyway width (mm)");
        lblKeyDepth.Text = T("Kama derinliği (mm)", "Keyway depth (mm)");
        cbiGearSpur.Content = T("Düz dişli", "Spur gear");
        cbiGearHelical.Content = T("Helisel dişli", "Helical gear");
        cbiGearInternal.Content = T("İç dişli", "Internal gear");
        cbiGearBevel.Content = T("Konik dişli", "Bevel gear");
        foreach (var (input, label) in new[] { (txtModule, lblModule), (txtTeeth, lblTeeth), (txtPressure, lblPressure),
            (txtBevel, lblBevel), (txtHelixAngle, lblHelixAngle), (txtWidth, lblWidth), (txtPipeDia, lblPipeDia),
            (txtBore, lblBore), (txtKeyWidth, lblKeyWidth), (txtKeyDepth, lblKeyDepth) })
            AutomationProperties.SetLabeledBy(input, label);
        AutomationProperties.SetLabeledBy(cmbGearType, lblGearType);
        btnGenerate.Content = T("Hesapla ve çiz", "Calculate and draw");
        btnClear.Content = T("Temizle", "Clear");
        UndoDraft.Content = T("Geri al", "Undo");
        RedoDraft.Content = T("Yinele", "Redo");
        ProjectShelf.Header = T("Kayıtlı projeler", "Saved projects");
        ProjectLabel.Text = T("Proje adı", "Project name");
        SaveSnapshot.Content = T("Yeni kayıt", "Save new");
        OpenSnapshot.Content = T("Aç", "Open");
        SearchLabel.Text = T("Proje ara", "Search projects");
        CopySnapshot.Content = T("Kopyala", "Duplicate");
        ExportSnapshot.Content = T(".gearjob kaydet", "Export .gearjob");
        UpdateProjectActions();
        RemoveSnapshot.Content = T("Sil", "Delete");
        lblProfileTitle.Text = T("Dişli profili", "Gear profile");
        lblPreview.Text = T("Profili çizmek için değerleri girip hesaplayın.", "Enter values and calculate to draw the gear.");
        chkCircles.Content = T("Referans daireleri", "Reference circles");
        lblPitchCircle.Text = T("d Bölüm", "d Pitch");
        lblTipCircle.Text = T("da Diş üstü", "da Tip");
        lblRootCircle.Text = T("df Diş dibi", "df Root");
        lblBaseCircle.Text = T("db Temel", "db Base");
        btnZoomFit.Content = T("Sığdır", "Fit");
        AutomationProperties.SetName(btnZoomIn, T("Yakınlaştır", "Zoom in"));
        AutomationProperties.SetName(btnZoomOut, T("Uzaklaştır", "Zoom out"));
        lblResultsTitle.Text = T("Ölçüler", "Dimensions");
        lblEquations.Text = T("Gelişmiş · SOLIDWORKS", "Advanced · SOLIDWORKS");
        btnCopyX.Content = T("X kopyala", "Copy X");
        btnCopyY.Content = T("Y kopyala", "Copy Y");
        btnCopyAll.Content = T("Tümünü kopyala", "Copy all");
        btnExport.Content = T("DXF dışa aktar", "Export DXF");
        btnCompare.Content = T("Atölyede karşılaştır", "Compare in workshop");
        lblValidation.Text = "";
        lblActionStatus.Text = "";
        WorkshopPane.IsTurkish = IsTurkish;
        UpdateThemeLabel();
        UpdateResult();
    }

    private void Input_Changed(object sender, TextChangedEventArgs e) => InvalidateResult();

    private void InvalidateResult()
    {
        lblValidation.Text = "";
        if (previewGear == null) return;
        previewGear = null;
        previewInput = null;
        UpdateResult();
    }

    private void ResetInputs()
    {
        foreach (TextBox input in new[] { txtModule, txtTeeth, txtWidth, txtHelixAngle, txtPipeDia,
                     txtBore, txtKeyWidth, txtKeyDepth }) input.Clear();
        txtPressure.Text = "20";
        txtShift.Text = txtBacklash.Text = "0";
        txtBevel.Text = "45";
        zoom = 1;
        lastDrawing = null;
        previewGear = null;
        previewInput = null;
        lblValidation.Text = "";
        UpdateResult();
    }

    private void btnClear_Click(object sender, RoutedEventArgs e)
    {
        ResetInputs();
        txtModule.Focus();
    }

    private void btnGenerate_Click(object sender, RoutedEventArgs e) => CalculateGear();

    private void CalculateGear()
    {
        InvalidateResult();
        try
        {
            var type = (GearType)cmbGearType.SelectedIndex;
            var module = ReadNumber(txtModule, lblModule.Text);
            if (!GearNumbers.TryReadTeeth(txtTeeth.Text, GearEngine.MaximumGearTeeth, out int teeth))
                throw new ArgumentException(T("Diş sayısı için sadece rakam kullanın (3–2000).",
                    "Enter 3–2000 teeth using digits only."));
            var input = new GearInput(type, module, teeth,
                Width: ReadNumber(txtWidth, lblWidth.Text, optional: true),
                Bore: type == GearType.Internal ? 0 : ReadNumber(txtBore, lblBore.Text, optional: true),
                KeywayWidth: type == GearType.Internal ? 0 : ReadNumber(txtKeyWidth, lblKeyWidth.Text, optional: true),
                KeywayDepth: type == GearType.Internal ? 0 : ReadNumber(txtKeyDepth, lblKeyDepth.Text, optional: true),
                HelixAngle: type is GearType.Helical or GearType.Internal ? ReadNumber(txtHelixAngle, lblHelixAngle.Text, optional: type == GearType.Internal) : 0,
                PipeDiameter: type == GearType.Internal ? ReadNumber(txtPipeDia, lblPipeDia.Text, optional: true) : 0,
                PressureAngle: ReadNumber(txtPressure, lblPressure.Text),
                ProfileShift: type == GearType.Spur ? ReadNumber(txtShift, lblShift.Text) : 0,
                Backlash: type == GearType.Spur ? ReadNumber(txtBacklash, lblBacklash.Text) : 0,
                BevelPitchAngle: type == GearType.Bevel ? ReadNumber(txtBevel, lblBevel.Text) : 45);
            previewGear = lastDrawing = GearEngine.Calculate(input);
            previewInput = input;
            zoom = 1;
            UpdateResult();
        }
        catch (ArgumentException ex)
        {
            lblValidation.Text = ex.ParamName switch
            {
                nameof(GearInput.ProfileShift) => T("Kaydırma −0,5 ile 0,5 arasında, boşluk 0 ≤ j < πm olmalı.", "Shift must be −0.5 to 0.5 and backlash 0 ≤ j < πm."),
                nameof(GearInput.Module) => T("Modül 0,000001–10000 mm arasında olmalı.", "Enter a module from 0.000001 to 10000 mm."),
                nameof(GearInput.PressureAngle) => T("Basınç açısı 0°’den büyük ve 45°’den küçük olmalı.", "Enter a pressure angle above 0° and below 45°."),
                nameof(GearInput.HelixAngle) => T("Helis açısı −90° ile 90° arasında olmalı. Sınırlar hariç.", "Enter a helix angle strictly between −90° and 90°."),
                nameof(GearInput.BevelPitchAngle) => T("Koni açısı 0°’den büyük ve 90°’den küçük olmalı.", "Enter a cone angle above 0° and below 90°."),
                nameof(GearInput.Bore) => T("Mil deliği çapı negatif olamaz ve diş dibi çapından küçük olmalı.", "The bore must be nonnegative and smaller than the root diameter."),
                nameof(GearInput.PipeDiameter) => T("Boru dış çapını boş bırakın veya diş dibi çapından büyük girin.", "Leave the pipe diameter blank or enter more than the root diameter."),
                nameof(GearInput.Width) => T("Diş genişliği negatif olamaz.", "Face width cannot be negative."),
                nameof(GearInput.KeywayWidth) or nameof(GearInput.KeywayDepth) => T(
                    "Kama için mil deliği ve pozitif ölçüler girin. Genişlik delik çapından küçük olmalı ve köşeler diş dibi dairesi içinde kalmalı.",
                    "Enter a bore and positive keyway dimensions. The slot must be narrower than the bore and fit within the root circle."),
                "profile" => T("Diş yanakları çakışıyor. Diş sayısını veya basınç açısını değiştirin.",
                    "Tooth flanks overlap. Change the tooth count or pressure angle."),
                _ => ex.Message
            };
        }
    }

    private static string EquationBody(string equation)
    {
        int separator = equation.IndexOf('=');
        return separator < 0 ? equation : equation[(separator + 1)..].Trim();
    }

    private string EquationRange(double? value) => value?.ToString("0.##########", CultureInfo.InvariantCulture) ?? "—";

    private void UpdateResult()
    {
        var gear = previewGear;
        bool available = gear != null;
        bool hasCurve = available && gear!.Type != GearType.Bevel;
        btnCopyX.IsEnabled = btnCopyY.IsEnabled = btnCopyAll.IsEnabled = hasCurve;
        btnZoomIn.IsEnabled = btnZoomOut.IsEnabled = btnZoomFit.IsEnabled = available;
        btnPlay.IsEnabled = available;
        if (!available) StopRotation();
        chkCircles.IsEnabled = available;
        btnCompare.IsEnabled = available;
        btnExport.IsEnabled = gear?.SpurProfile != null;
        lblActionStatus.Text = "";
        txtEquationX.Text = hasCurve ? EquationBody(gear!.SwEquationX) : "";
        txtEquationY.Text = hasCurve ? EquationBody(gear!.SwEquationY) : "";
        txtRange.Text = hasCurve ? $"t1 = {EquationRange(gear!.T1)}\nt2 = {EquationRange(gear.T2)}" : "";
        lblRangeHelp.Text = gear?.SpurProfile is { } profile
            ? T($"Tek yanak, dönüşsüz denklem. Alt yanağı {EquationRange(profile.LowerFlankBaseAngle)} radyan döndürün, üst yanak için sonucu X eksenine göre aynalayın.",
                $"Single unrotated flank. Rotate by {EquationRange(profile.LowerFlankBaseAngle)} radians for the lower flank, then mirror across X for the upper flank.")
            : available ? gear!.Type == GearType.Bevel
                ? T("Ölçüler konik dişlinin büyük ucuna aittir.", "Dimensions apply at the large end of the bevel gear.")
                : T("Alın düzleminde tek yanak referansı. Bu tip için eğri aralığı hesaplanmıyor.",
                    "Single flank reference in the transverse plane. A curve range is unavailable for this type.")
                : "";
        lblGeometryNote.Text = gear?.UndercutRisk == true
            ? T("Teorik diş dibi oyulması riski var.", "Theoretical undercut risk.") : "";
        lblDxfScope.Text = gear?.SpurProfile != null
            ? T("DXF dış hattı içerir. Mil deliği, kama yuvası ve kesici takımın diş dibi radyüsü kapsam dışıdır.",
                "DXF contains the outer outline. The bore, keyway and cutter-generated root fillet are excluded.") : "";
        lblPreviewMode.Text = available ? gear!.SpurProfile != null
            ? T("Referans profil · mm", "Reference profile · mm")
            : T("Şematik diş profili · mm", "Schematic tooth profile · mm") : "";
        if (gear is null)
            txtTechData.Text = T("Sonuçlar bekleniyor.", "Waiting for results.");
        else
        {
            string Measure(string tr, string en, double value) => $"{T(tr, en)}  {N(value)} mm";
            var measures = new List<string>
            {
                Measure("Bölüm çapı d", "Pitch dia. d", gear.PitchDiameter),
                Measure("Diş üstü çapı da", "Tip dia. da", gear.OuterDiameter),
                Measure("Diş dibi çapı df", "Root dia. df", gear.RootDiameter),
                Measure("Temel çap db", "Base dia. db", gear.BaseDiameter),
                Measure("Normal adım p", "Normal pitch p", gear.Pitch),
                Measure("Alın adımı pt", "Transverse pitch pt", gear.TransversePitch),
                $"{T("Normal açı", "Normal angle")}  {N(gear.NormalPressureAngle)}°",
                $"{T("Alın açısı", "Transverse angle")}  {N(gear.TransversePressureAngle)}°"
            };
            if (gear.HelixAngle != 0)
                measures.Add($"{T("Helis açısı", "Helix angle")}  {N(gear.HelixAngle)}°");
            if (gear.Type == GearType.Bevel)
                measures.Add($"{T("Bölüm konisi açısı", "Pitch cone angle")}  {N(gear.BevelPitchAngle)}°");
            if (gear.Type == GearType.Spur)
                measures.Add(Measure("Bölümde diş kalınlığı", "Pitch tooth thickness", gear.ToothThickness));
            if (gear.Width > 0)
                measures.Add(Measure("Diş genişliği", "Face width", gear.Width));
            if (gear.PipeDiameter > 0)
                measures.Add(Measure("Boru dış çapı", "Pipe outer dia.", gear.PipeDiameter));
            if (gear.Bore > 0)
                measures.Add(Measure("Mil deliği çapı", "Bore dia.", gear.Bore));
            if (gear.KeywayWidth > 0 && gear.KeywayDepth > 0)
                measures.Add($"{T("Kama yuvası", "Keyway")}  {N(gear.KeywayWidth)} × {N(gear.KeywayDepth)} mm");
            txtTechData.Text = string.Join("\n", measures);
        }
        RenderPreview();
    }

    private void Copy_Click(object sender, RoutedEventArgs e)
    {
        if (previewGear is null) return;
        var text = (sender as Button)?.Tag switch
        {
            "X" => txtEquationX.Text,
            "Y" => txtEquationY.Text,
            _ => $"X(t) = {txtEquationX.Text}\nY(t) = {txtEquationY.Text}\n{txtRange.Text}"
        };
        try
        {
            Clipboard.SetText(text);
            lblActionStatus.Text = T("Panoya kopyalandı.", "Copied to clipboard.");
        }
        catch (ExternalException)
        {
            lblActionStatus.Text = T("Panoya erişilemedi.", "The clipboard is unavailable.");
        }
    }

    private void Export_Click(object sender, RoutedEventArgs e)
    {
        if (previewGear?.SpurProfile is null) return;
        var dialog = new SaveFileDialog
        {
            Title = T("Dişli dış hattını DXF olarak kaydet", "Save gear outline as DXF"),
            DefaultExt = ".dxf",
            Filter = "DXF (*.dxf)|*.dxf",
            FileName = $"spur-z{previewGear.Teeth}.dxf"
        };
        if (dialog.ShowDialog(this) != true) return;
        try
        {
            SpurDxf.Write(dialog.FileName, previewGear);
            lblActionStatus.Text = T("Dış hat DXF olarak kaydedildi.", "Outline saved as DXF.");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException)
        {
            lblActionStatus.Text = T("DXF kaydedilemedi. ", "Could not save the DXF. ") + ex.Message;
        }
    }

    private void Compare_Click(object sender, RoutedEventArgs e)
    {
        if (previewInput is not GearInput gear) return;
        WorkshopPane.CompareCurrentGear(gear);
        OpenWorkshop(true);
    }

    private void ZoomOut_Click(object sender, RoutedEventArgs e) => SetZoom(zoom / 1.25);
    private void ZoomIn_Click(object sender, RoutedEventArgs e) => SetZoom(zoom * 1.25);
    private void ZoomFit_Click(object sender, RoutedEventArgs e) => SetZoom(1);
    private void Circles_Changed(object sender, RoutedEventArgs e) { if (!initializing) RenderPreview(); }
    private void GearCanvas_SizeChanged(object sender, SizeChangedEventArgs e) { if (!initializing) RenderPreview(); }

    private void GearCanvas_MouseWheel(object sender, MouseWheelEventArgs e)
    {
        if (previewGear is null) return;
        SetZoom(e.Delta > 0 ? zoom * 1.25 : zoom / 1.25);
        e.Handled = true;
    }

    private void SetZoom(double value)
    {
        zoom = Math.Clamp(value, 0.5, 4);
        RenderPreview();
    }

    private void RenderPreview()
    {
        var canvas = GearCanvas;
        canvas.Children.Clear();
        double width = canvas.ActualWidth, height = canvas.ActualHeight;
        if (previewGear == null && lastDrawing != null)
            lblPreviewMode.Text = T("Önceki geçerli sonuç", "Previous valid result");
        lblPreview.Visibility = previewGear == null && lastDrawing == null ? Visibility.Visible : Visibility.Collapsed;
        circleLegend.Visibility = previewGear != null && chkCircles.IsChecked == true ? Visibility.Visible : Visibility.Collapsed;
        lblZoom.Text = previewGear != null ? $"{zoom:P0}" : "";
        if (width <= 0 || height <= 0) return;

        for (double x = (width / 2) % 24; x < width; x += 24)
            DrawLine(x, 0, x, height, "GridBrush");
        for (double y = (height / 2) % 24; y < height; y += 24)
            DrawLine(0, y, width, y, "GridBrush");
        var gear = previewGear ?? lastDrawing;
        if (gear is null) return;

        double cx = width / 2, cy = height / 2;
        bool internalGear = gear.Type == GearType.Internal;
        double envelope = internalGear ? Math.Max(gear.PipeDiameter, gear.RootDiameter + (gear.PipeDiameter <= 0 ? 4 * gear.Module : 0))
            : gear.OuterDiameter;
        double scale = Math.Min(width, height) * .77 / envelope * zoom;
        Point View(GearPoint p) => new(cx + p.X * scale, cy - p.Y * scale);

        Geometry shape;
        if (gear.SpurProfile is { } spur)
        {
            var geometry = new StreamGeometry();
            using (var context = geometry.Open())
            {
                var points = spur.PreviewOutline;
                context.BeginFigure(View(points[0]), true, true);
                for (int i = 1; i < points.Count; i++)
                    context.LineTo(View(points[i]), true, false);
            }
            geometry.Freeze();
            shape = geometry;
        }
        else
        {
            shape = BuildSchematic(gear, cx, cy, scale);
        }

        if (internalGear)
        {
            var outerRim = new EllipseGeometry(new Point(cx, cy), envelope * scale / 2, envelope * scale / 2);
            shape = new CombinedGeometry(GeometryCombineMode.Exclude, outerRim, shape);
        }
        else if (gear.Bore > 0)
        {
            double boreRadius = gear.Bore * scale / 2;
            Geometry hole = new EllipseGeometry(new Point(cx, cy), boreRadius, boreRadius);
            if (gear.KeywayWidth > 0 && gear.KeywayDepth > 0)
            {
                double keyWidth = gear.KeywayWidth * scale;
                double keyDepth = gear.KeywayDepth * scale;
                double keyBase = Math.Sqrt(Math.Max(0, boreRadius * boreRadius - keyWidth * keyWidth / 4));
                var keyway = new RectangleGeometry(new Rect(cx - keyWidth / 2, cy - boreRadius - keyDepth, keyWidth,
                    boreRadius + keyDepth - keyBase + .3));
                hole = new CombinedGeometry(GeometryCombineMode.Union, hole, keyway);
            }
            shape = new CombinedGeometry(GeometryCombineMode.Exclude, shape, hole);
        }

        if (gear.HelixAngle != 0)
        {
            var shadow = shape.Clone();
            shadow.Transform = new TranslateTransform(Math.CopySign(4, gear.HelixAngle), 4);
            canvas.Children.Add(new Path
            {
                Data = shadow, RenderTransform = gearRotation, Stroke = BrushFor("ProfileShadowBrush"), Fill = BrushFor("ProfileShadowBrush"),
                StrokeThickness = 1.2, IsHitTestVisible = false
            });
        }
        canvas.Children.Add(new Path
        {
            Data = shape, RenderTransform = gearRotation, Stroke = BrushFor("ProfileStrokeBrush"), Fill = BrushFor("ProfileFillBrush"),
            StrokeThickness = 1.5, IsHitTestVisible = false
        });

        if (chkCircles.IsChecked == true)
        {
            DrawCircle(cx, cy, gear.PitchDiameter * scale, "PitchCircleBrush", new DoubleCollection { 8, 4 });
            DrawCircle(cx, cy, gear.OuterDiameter * scale, "TipCircleBrush", new DoubleCollection { 9, 5, 2, 5 });
            DrawCircle(cx, cy, gear.RootDiameter * scale, "RootCircleBrush", new DoubleCollection { 2, 4 });
            DrawCircle(cx, cy, gear.BaseDiameter * scale, "BaseCircleBrush", new DoubleCollection { 3, 4 });
        }
        DrawLine(cx - 10, cy, cx + 10, cy, "RootCircleBrush");
        DrawLine(cx, cy - 10, cx, cy + 10, "RootCircleBrush");

        double targetScaleLength = Math.Min(width / 4, 96) / scale;
        if (!double.IsFinite(targetScaleLength) || targetScaleLength <= 0) return;
        var increment = Math.Pow(10, Math.Floor(Math.Log10(targetScaleLength)));
        double scaleLength = (targetScaleLength / increment) switch { >= 5 => increment * 5, >= 2 => increment * 2, _ => increment };
        double scalePixels = scaleLength * scale;
        double scaleY = height - 16;
        DrawLine(14, scaleY, 14 + scalePixels, scaleY, "TextBrush");
        DrawLine(14, scaleY - 3, 14, scaleY + 3, "TextBrush");
        DrawLine(14 + scalePixels, scaleY - 3, 14 + scalePixels, scaleY + 3, "TextBrush");
        var label = new TextBlock { Text = $"{N(scaleLength)} mm", Foreground = BrushFor("TextBrush"), FontFamily = new FontFamily("Consolas"), FontSize = 11 };
        Canvas.SetLeft(label, 14);
        Canvas.SetTop(label, scaleY - 19);
        canvas.Children.Add(label);
    }

    private static Geometry BuildSchematic(GearData gear, double cx, double cy, double scale)
    {
        int teeth = (int)gear.Teeth;
        double root = gear.RootDiameter * scale / 2;
        double tip = gear.OuterDiameter * scale / 2;
        double pitch = Math.Tau / teeth;
        Point At(double angle, double radius) => new(cx + radius * Math.Cos(angle), cy - radius * Math.Sin(angle));

        var outline = new StreamGeometry();
        using (var context = outline.Open())
        {
            context.BeginFigure(At(-pitch / 4, root), true, true);
            for (int tooth = 0; tooth < teeth; tooth++)
            {
                double angle = tooth * pitch;
                if (tooth > 0) context.LineTo(At(angle - pitch / 4, root), true, false);
                context.LineTo(At(angle - pitch / 10, tip), true, false);
                context.LineTo(At(angle + pitch / 10, tip), true, false);
                context.LineTo(At(angle + pitch / 4, root), true, false);
            }
        }
        outline.Freeze();
        return outline;
    }

    private void DrawLine(double x1, double y1, double x2, double y2, string brushKey) =>
        GearCanvas.Children.Add(new Line
        {
            X1 = x1, Y1 = y1, X2 = x2, Y2 = y2, Stroke = BrushFor(brushKey),
            StrokeThickness = 1, IsHitTestVisible = false
        });

    private void DrawCircle(double cx, double cy, double diameter, string brushKey, DoubleCollection dash)
    {
        var circle = new Ellipse
        {
            Width = diameter, Height = diameter, Stroke = BrushFor(brushKey), StrokeThickness = 1,
            StrokeDashArray = dash, IsHitTestVisible = false
        };
        Canvas.SetLeft(circle, cx - diameter / 2);
        Canvas.SetTop(circle, cy - diameter / 2);
        GearCanvas.Children.Add(circle);
    }
}
