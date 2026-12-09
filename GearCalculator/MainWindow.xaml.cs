using System.Globalization;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Shapes;

namespace GearCalculator;

public partial class MainWindow : Window
{
    private GearData? previewGear;
    private bool isLightTheme;
    private bool ready;

    private bool IsTurkish => cmbLanguage.SelectedIndex == 1;
    private CultureInfo DisplayCulture => CultureInfo.GetCultureInfo(IsTurkish ? "tr-TR" : "en-US");

    public MainWindow()
    {
        InitializeComponent();
        ApplyTheme();
        ready = true;
        UpdateGearFields();
        ApplyLanguage();
    }

    private string T(string turkish, string english) => IsTurkish ? turkish : english;
    private string Number(double value) => value.ToString("0.##", DisplayCulture);
    private string Millimeters(double value) => $"{Number(value)} mm";

    private void BtnTheme_Click(object sender, RoutedEventArgs e)
    {
        isLightTheme = !isLightTheme;
        ApplyTheme();
    }

    private void ApplyTheme()
    {
        SetThemeBrush("WindowBrush", "#F1F3F6", "#0B0D11");
        SetThemeBrush("PanelBrush", "#FFFFFF", "#151A23");
        SetThemeBrush("TextBrush", "#182437", "#EEF3FA");
        SetThemeBrush("MutedTextBrush", "#526278", "#AAB8CC");
        SetThemeBrush("BorderBrush", "#D8DFE9", "#374456");
        SetThemeBrush("SoftBrush", "#F5F7FA", "#1D2634");
        SetThemeBrush("AccentBrush", "#234CB7", "#A3C0FF");
        SetThemeBrush("AccentInkBrush", "#FFFFFF", "#151A23");
        SetThemeBrush("HoverBrush", "#EAF0FF", "#233658");
        SetThemeBrush("ErrorBrush", "#A22F33", "#FFB2B5");
        SetThemeBrush("ErrorPanelBrush", "#FFF1F1", "#39242B");
        SetThemeBrush("GridBrush", "#E3EAF3", "#293749");
        SetThemeBrush("GuideBrush", "#8194AE", "#8599B8");
        SetThemeBrush("ProfileFillBrush", "#DCE7FF", "#2C4265");
        btnTheme.Content = isLightTheme ? T("Koyu tema", "Dark theme") : T("Açık tema", "Light theme");
    }

    private void SetThemeBrush(string resourceKey, string light, string dark)
    {
        var brush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(isLightTheme ? light : dark));
        brush.Freeze();
        Resources[resourceKey] = brush;
    }

    private void TitleBar_MouseDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            ToggleMaximize();
            return;
        }

        DragMove();
    }

    private void BtnMinimize_Click(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;
    private void BtnMaximize_Click(object sender, RoutedEventArgs e) => ToggleMaximize();
    private void ToggleMaximize() => WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;
    private void BtnClose_Click(object sender, RoutedEventArgs e) => Close();

    private void cmbGearType_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (!ready) return;
        UpdateGearFields();
        InvalidateResult();
    }

    private void UpdateGearFields()
    {
        int type = cmbGearType.SelectedIndex;
        panelHelix.Visibility = type == 0 ? Visibility.Collapsed : Visibility.Visible;
        panelPipe.Visibility = type == 2 ? Visibility.Visible : Visibility.Collapsed;
        panelShaft.Visibility = type == 2 ? Visibility.Collapsed : Visibility.Visible;
        if (type == 0) txtHelixAngle.Clear();
    }

    private void cmbLanguage_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (ready) ApplyLanguage();
    }

    private void ApplyLanguage()
    {
        lblMainTitle.Text = T("Tek Dişli", "Single Gear");
        lblIntroduction.Text = T("Dişlinin geometrisini ve SOLIDWORKS denklemlerini hazırla.",
            "Calculate gear geometry and prepare SOLIDWORKS equations.");
        lblInputsTitle.Text = T("Girdiler", "Inputs");
        lblGearType.Text = T("Dişli tipi", "Gear type");
        lblModule.Text = T("Modül", "Module");
        lblPressure.Text = T("Basınç açısı", "Pressure angle");
        txtPressure.Text = Number(GearEngine.PressureAngleDegrees);
        lblTeeth.Text = T("Diş sayısı", "Teeth count");
        lblHelixAngle.Text = T("Helis açısı", "Helix angle");
        lblDimensions.Text = T("Bağlantı ölçüleri", "Mounting dimensions");
        lblWidth.Text = T("Diş genişliği", "Face width");
        lblPipeDia.Text = T("Boru dış çapı", "Pipe outer diameter");
        lblBore.Text = T("Mil deliği çapı", "Bore diameter");
        lblKeyWidth.Text = T("Kama genişliği", "Keyway width");
        lblKeyDepth.Text = T("Kama derinliği", "Keyway depth");

        cbiGearSpur.Content = T("Düz dişli", "Spur gear");
        cbiGearHelical.Content = T("Helisel dişli", "Helical gear");
        cbiGearInternal.Content = T("İç dişli", "Internal gear");
        cbiGearBevel.Content = T("Konik dişli", "Bevel gear");

        btnGenerate.Content = T("Hesapla", "Calculate");
        btnClear.Content = T("Temizle", "Clear");
        btnTheme.Content = isLightTheme ? T("Koyu tema", "Dark theme") : T("Açık tema", "Light theme");
        lblDrawingTitle.Text = T("Dişli çizimi", "Gear drawing");
        lblPreview.Text = T("Çizimi görmek için hesaplayın.", "Calculate to view the drawing.");
        lblDrawingLegend.Text = T("Bölüm dairesi  —  —", "Pitch circle  —  —");
        lblResultsTitle.Text = T("Sonuçlar", "Results");
        lblPitch.Text = T("Bölüm çapı", "Pitch diameter");
        lblBase.Text = T("Temel daire çapı", "Base diameter");
        lblOuter.Text = T("Dış çap", "Outside diameter");
        lblRoot.Text = T("Taban çapı", "Root diameter");
        lblStep.Text = T("Adım", "Pitch");
        lblResultTeeth.Text = T("Diş sayısı", "Teeth count");
        lblEquationsTitle.Text = T("SOLIDWORKS denklemleri", "SOLIDWORKS equations");
        btnCopyEquations.Content = T("Denklemleri kopyala", "Copy equations");

        if (previewGear is null) InvalidateResult();
        else ShowResult(previewGear);
    }

    private void btnClear_Click(object sender, RoutedEventArgs e)
    {
        foreach (TextBox field in new[] { txtModule, txtTeeth, txtHelixAngle, txtWidth, txtPipeDia,
                     txtBore, txtKeyWidth, txtKeyDepth })
            field.Clear();

        InvalidateResult();
        txtModule.Focus();
    }

    private void NumberInput_Changed(object sender, TextChangedEventArgs e)
    {
        if (ready) InvalidateResult();
    }

    private void InvalidateResult()
    {
        bool teethValid = UpdateTeethError(showEmpty: false, out _);
        bool moduleValid = UpdateModuleError(showEmpty: false, out _);
        btnGenerate.IsEnabled = teethValid && moduleValid;
        ClearResult(!teethValid || !moduleValid);
    }

    private bool UpdateTeethError(bool showEmpty, out int toothCount)
    {
        string input = txtTeeth.Text;
        toothCount = 0;
        string? error = null;

        if (showEmpty || !string.IsNullOrWhiteSpace(input))
        {
            if (!GearInputText.TryReadToothCount(input, out toothCount))
                error = T("Diş sayısı tam sayı olmalı", "Teeth count must be a whole number");
            else if (toothCount < GearEngine.MinimumToothCount)
                error = T("Diş sayısı en az 3 olmalı", "Teeth count must be at least 3");
        }

        return SetFieldError(txtTeeth, errTeeth, error);
    }

    private bool UpdateModuleError(bool showEmpty, out double module)
    {
        string input = txtModule.Text;
        module = 0;
        string? error = null;

        if ((showEmpty || !string.IsNullOrWhiteSpace(input)) &&
            (!GearInputText.TryReadNumber(input, out module) || module <= 0))
            error = T("Modül sıfırdan büyük olmalı", "Module must be greater than zero");

        return SetFieldError(txtModule, errModule, error);
    }

    private static bool SetFieldError(TextBox input, TextBlock message, string? error)
    {
        message.Text = error ?? string.Empty;
        AutomationProperties.SetHelpText(input, message.Text);
        if (error is null)
        {
            message.Visibility = Visibility.Collapsed;
            input.ClearValue(Control.BorderBrushProperty);
            input.ClearValue(Control.BackgroundProperty);
            return true;
        }

        message.Visibility = Visibility.Visible;
        input.SetResourceReference(Control.BorderBrushProperty, "ErrorBrush");
        input.SetResourceReference(Control.BackgroundProperty, "ErrorPanelBrush");
        return false;
    }

    private void btnGenerate_Click(object sender, RoutedEventArgs e)
    {
        bool moduleValid = UpdateModuleError(showEmpty: true, out double module);
        bool teethValid = UpdateTeethError(showEmpty: true, out int teeth);

        if (!moduleValid || !teethValid)
        {
            ClearResult(hasErrors: true);
            (moduleValid ? txtTeeth : txtModule).Focus();
            return;
        }

        try
        {
            bool internalGear = cmbGearType.SelectedIndex == 2;
            GearData result = GearEngine.Calculate(module, teeth, ReadOptional(txtWidth),
                internalGear ? 0 : ReadOptional(txtBore), internalGear ? 0 : ReadOptional(txtKeyWidth),
                internalGear ? 0 : ReadOptional(txtKeyDepth),
                panelHelix.Visibility == Visibility.Visible ? ReadOptional(txtHelixAngle) : 0,
                internalGear ? ReadOptional(txtPipeDia) : 0,
                (cmbGearType.SelectedItem as ComboBoxItem)?.Content.ToString() ?? "Spur gear");

            ShowResult(result);
        }
        catch (ArgumentException)
        {
            ClearResult(hasErrors: true);
            lblResultStatus.Text = T("Geçerli sayısal değerler girin.", "Enter valid numeric values.");
        }
    }

    private static double ReadOptional(TextBox input)
    {
        if (string.IsNullOrWhiteSpace(input.Text)) return 0;
        if (GearInputText.TryReadNumber(input.Text, out double value)) return value;
        throw new ArgumentException("Invalid number.");
    }

    private void ClearResult(bool hasErrors)
    {
        previewGear = null;
        RenderPreview();
        pnlMeasurements.Visibility = Visibility.Collapsed;
        lblInputSummary.Visibility = Visibility.Collapsed;
        lblInputSummary.Text = string.Empty;
        txtPitchResult.Text = string.Empty;
        txtBaseResult.Text = string.Empty;
        txtOuterResult.Text = string.Empty;
        txtRootResult.Text = string.Empty;
        txtStepResult.Text = string.Empty;
        txtResultTeethResult.Text = string.Empty;
        pnlResultStatus.Visibility = Visibility.Visible;
        pnlResultStatus.SetResourceReference(Border.BackgroundProperty, hasErrors ? "ErrorPanelBrush" : "SoftBrush");
        lblResultStatus.SetResourceReference(TextBlock.ForegroundProperty, hasErrors ? "ErrorBrush" : "MutedTextBrush");
        lblResultStatus.Text = hasErrors
            ? T("Sonuçları görmek için girdileri düzeltin.", "Correct the inputs to see results.")
            : T("Ölçüleri görmek için Hesapla’yı seçin.", "Select Calculate to see the measurements.");
        lblDrawingMetric.Text = string.Empty;
        lblDrawingLegend.Visibility = Visibility.Collapsed;
        txtTechData.Text = string.Empty;
        btnCopyEquations.IsEnabled = false;
        lblEquationStatus.Text = T("Denklemler geçerli bir hesaplamadan sonra görünür.", "Equations appear after a valid calculation.");
    }

    private void ShowResult(GearData result)
    {
        previewGear = result;
        RenderPreview();
        pnlMeasurements.Visibility = Visibility.Visible;
        pnlResultStatus.Visibility = Visibility.Collapsed;
        txtPitchResult.Text = Millimeters(result.PitchDiameter);
        txtBaseResult.Text = Millimeters(result.BaseDiameter);
        txtOuterResult.Text = Millimeters(result.OuterDiameter);
        txtRootResult.Text = Millimeters(result.RootDiameter);
        txtStepResult.Text = Millimeters(result.Pitch);
        txtResultTeethResult.Text = Number(result.Teeth);
        lblDrawingMetric.Text = $"{lblPitch.Text}  Ø{Millimeters(result.PitchDiameter)}";
        lblDrawingLegend.Visibility = Visibility.Visible;

        List<string> dimensions = new();
        if (result.Width > 0) dimensions.Add($"{lblWidth.Text} {Millimeters(result.Width)}");
        if (result.HelixAngle > 0) dimensions.Add($"{lblHelixAngle.Text} {Number(result.HelixAngle)}°");
        if (result.PipeDiameter > 0) dimensions.Add($"{lblPipeDia.Text} {Millimeters(result.PipeDiameter)}");
        if (result.Bore > 0) dimensions.Add($"{lblBore.Text} {Millimeters(result.Bore)}");
        if (result.KeywayWidth > 0) dimensions.Add($"{lblKeyWidth.Text} {Millimeters(result.KeywayWidth)}");
        if (result.KeywayDepth > 0) dimensions.Add($"{lblKeyDepth.Text} {Millimeters(result.KeywayDepth)}");
        lblInputSummary.Text = string.Join("  ·  ", dimensions);
        lblInputSummary.Visibility = dimensions.Count == 0 ? Visibility.Collapsed : Visibility.Visible;

        txtTechData.Text = $"{result.SwEquationX}{Environment.NewLine}{result.SwEquationY}";
        btnCopyEquations.IsEnabled = true;
        lblEquationStatus.Text = T("Evolvent denklemleri", "Involute equations");
    }

    private void BtnCopyEquations_Click(object sender, RoutedEventArgs e)
    {
        if (previewGear is null) return;
        try
        {
            Clipboard.SetText(txtTechData.Text);
            lblEquationStatus.Text = T("Denklemler panoya kopyalandı.", "Equations copied to the clipboard.");
        }
        catch (ExternalException)
        {
            lblEquationStatus.Text = T("Pano kullanılamıyor. Denklemleri seçip kopyalayabilirsiniz.",
                "The clipboard is unavailable. You can select and copy the equations.");
        }
    }

    private void GearCanvas_SizeChanged(object sender, SizeChangedEventArgs e)
    {
        if (ready) RenderPreview();
    }

    private void RenderPreview()
    {
        GearCanvas.Children.Clear();
        lblPreview.Visibility = previewGear is null ? Visibility.Visible : Visibility.Collapsed;
        if (previewGear is not null) DrawGear(previewGear);
    }

    private void DrawGear(GearData gear)
    {
        double width = GearCanvas.ActualWidth;
        double height = GearCanvas.ActualHeight;
        if (width <= 0 || height <= 0) return;

        double centerX = width / 2;
        double centerY = height / 2;
        bool isInternal = gear.GearType.Contains("Internal") || gear.GearType.Contains("İç");
        bool canShowHelix = isInternal || gear.GearType.Contains("Helical") || gear.GearType.Contains("Helisel") ||
            gear.GearType.Contains("Bevel") || gear.GearType.Contains("Konik");

        double maxDiameter = !isInternal ? gear.OuterDiameter
            : gear.PipeDiameter > gear.RootDiameter ? gear.PipeDiameter : gear.RootDiameter + 20;
        if (maxDiameter <= 0) return;
        double scale = Math.Min(width, height) * 0.86 / maxDiameter;
        if (!double.IsFinite(scale)) return;

        AddGuideLine(0, centerY, width, centerY);
        AddGuideLine(centerX, 0, centerX, height);
        if (canShowHelix && gear.HelixAngle > 0)
            DrawShape(gear, centerX, centerY, scale, true, isInternal, gear.PipeDiameter, gear.HelixAngle);

        DrawShape(gear, centerX, centerY, scale, false, isInternal, gear.PipeDiameter, gear.HelixAngle);
        AddGuideCircle(centerX, centerY, gear.PitchDiameter * scale, fine: false);
        AddGuideCircle(centerX, centerY, gear.BaseDiameter * scale, fine: true);
        AddGuideLine(centerX - 7, centerY, centerX + 7, centerY, dashed: false);
        AddGuideLine(centerX, centerY - 7, centerX, centerY + 7, dashed: false);
    }

    private void AddGuideLine(double x1, double y1, double x2, double y2, bool dashed = true)
    {
        var line = new Line { X1 = x1, Y1 = y1, X2 = x2, Y2 = y2, StrokeThickness = 1 };
        if (dashed) line.StrokeDashArray = new DoubleCollection { 5, 5 };
        line.SetResourceReference(Shape.StrokeProperty, "GuideBrush");
        GearCanvas.Children.Add(line);
    }

    private void AddGuideCircle(double x, double y, double diameter, bool fine)
    {
        var circle = new Ellipse
        {
            Width = diameter,
            Height = diameter,
            StrokeThickness = 1,
            StrokeDashArray = fine ? new DoubleCollection { 2, 4 } : new DoubleCollection { 5, 4 }
        };

        circle.SetResourceReference(Shape.StrokeProperty, fine ? "GuideBrush" : "AccentBrush");
        Canvas.SetLeft(circle, x - diameter / 2);
        Canvas.SetTop(circle, y - diameter / 2);
        GearCanvas.Children.Add(circle);
    }

    private void DrawShape(GearData gear, double cx, double cy, double scale, bool isShadow, bool isInternal, double pipeDia, double beta)
    {
        int z = (int)gear.Teeth;
        // At this density teeth are narrower than the preview pixels.
        if (z > 3600)
        {
            var outline = new EllipseGeometry(new Point(cx, cy), gear.OuterDiameter * scale / 2, gear.OuterDiameter * scale / 2);
            AddProfilePath(outline, isShadow);
            return;
        }

        double angleStep = 2 * Math.PI / z;
        double rRoot = (gear.RootDiameter / 2.0) * scale;
        double rTip = (gear.OuterDiameter / 2.0) * scale;

        PathGeometry profile = new PathGeometry();
        PathFigure fig = new PathFigure { IsClosed = true };

        double rotationOffset = isShadow ? (beta * 0.005) : 0;
        double offsetX = isShadow ? 4 : 0;
        double offsetY = isShadow ? 4 : 0;

        for (int i = 0; i < z; i++)
        {
            double a = (i * angleStep) + rotationOffset;
            double rootAngle1 = a - (angleStep * 0.25);
            double tipAngle1 = a - (angleStep * 0.10);
            double tipAngle2 = a + (angleStep * 0.10);
            double rootAngle2 = a + (angleStep * 0.25);

            Point p1 = new Point(cx + offsetX + rRoot * Math.Cos(rootAngle1), cy + offsetY + rRoot * Math.Sin(rootAngle1));
            Point p2 = new Point(cx + offsetX + rTip * Math.Cos(tipAngle1), cy + offsetY + rTip * Math.Sin(tipAngle1));
            Point p3 = new Point(cx + offsetX + rTip * Math.Cos(tipAngle2), cy + offsetY + rTip * Math.Sin(tipAngle2));
            Point p4 = new Point(cx + offsetX + rRoot * Math.Cos(rootAngle2), cy + offsetY + rRoot * Math.Sin(rootAngle2));

            if (i == 0) fig.StartPoint = p1;
            else fig.Segments.Add(new LineSegment(p1, true));

            fig.Segments.Add(new LineSegment(p2, true));
            fig.Segments.Add(new LineSegment(p3, true));
            fig.Segments.Add(new LineSegment(p4, true));
        }
        profile.Figures.Add(fig);

        Geometry finalShape = profile;

        if (isInternal)
        {
            double rPipe = (pipeDia / 2.0) * scale;
            if (rPipe <= rRoot) rPipe = rRoot + (10 * scale);

            Geometry pipeGeo = new EllipseGeometry(new Point(cx + offsetX, cy + offsetY), rPipe, rPipe);
            finalShape = new CombinedGeometry(GeometryCombineMode.Exclude, pipeGeo, profile);
        }
        else if (gear.Bore > 0 && !isShadow)
        {
            double rBore = (gear.Bore / 2.0) * scale;
            Geometry boreGeo = new EllipseGeometry(new Point(cx, cy), rBore, rBore);

            if (gear.KeywayWidth > 0 && gear.KeywayDepth > 0)
            {
                double kw = gear.KeywayWidth * scale;
                double kd = gear.KeywayDepth * scale;
                Rect kwRect = new Rect(cx - (kw / 2.0), cy - rBore - kd, kw, kd + 5);
                boreGeo = new CombinedGeometry(GeometryCombineMode.Union, boreGeo, new RectangleGeometry(kwRect));
            }
            finalShape = new CombinedGeometry(GeometryCombineMode.Exclude, profile, boreGeo);
        }

        AddProfilePath(finalShape, isShadow);
    }

    private void AddProfilePath(Geometry outline, bool isShadow)
    {
        var path = new Path { Data = outline, StrokeThickness = 1.5 };
        path.SetResourceReference(Shape.FillProperty, isShadow ? "BorderBrush" : "ProfileFillBrush");
        path.SetResourceReference(Shape.StrokeProperty, isShadow ? "GuideBrush" : "AccentBrush");
        GearCanvas.Children.Add(path);
    }
}
