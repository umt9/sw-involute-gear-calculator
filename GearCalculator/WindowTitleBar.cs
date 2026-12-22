using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Interop;

namespace GearCalculator;

public partial class MainWindow
{
    private const int WmNcHitTest = 0x0084;
    private const int WmNcMouseMove = 0x00A0;
    private const int WmNcMouseLeave = 0x02A2;
    private const int HtMaxButton = 9;
    private const uint TrackNonClientLeave = 0x12;

    private bool singleLayoutCompact;

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

    [StructLayout(LayoutKind.Sequential)]
    private struct MouseTracking
    {
        internal uint Size;
        internal uint Flags;
        internal IntPtr Window;
        internal uint HoverTime;
    }

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool TrackMouseEvent(ref MouseTracking tracking);

    private void InitializeTitleBar()
    {
        MatchTitleBar();
        if (OperatingSystem.IsWindowsVersionAtLeast(10, 0, 22000) && PresentationSource.FromVisual(this) is HwndSource source)
        {
            source.AddHook(CaptionHitTest);
            Deactivated += (_, _) => btnMaximize.Tag = null;
        }
    }

    private void MatchTitleBar()
    {
        var hwnd = new WindowInteropHelper(this).Handle;
        if (hwnd == IntPtr.Zero || !OperatingSystem.IsWindowsVersionAtLeast(10, 0, 17763)) return;
        int dark = isLightTheme ? 0 : 1;
        _ = DwmSetWindowAttribute(hwnd, OperatingSystem.IsWindowsVersionAtLeast(10, 0, 18985) ? 20 : 19, ref dark, sizeof(int));
    }

    private IntPtr CaptionHitTest(IntPtr hwnd, int message, IntPtr wParam, IntPtr lParam, ref bool handled)
    {
        if (message == WmNcHitTest && btnMaximize.IsLoaded && btnMaximize.IsEnabled)
        {
            long position = lParam.ToInt64();
            var pixel = new Point((short)position, (short)(position >> 16));
            var buttonPoint = btnMaximize.PointFromScreen(pixel);
            if (new Rect(btnMaximize.RenderSize).Contains(buttonPoint))
            {
                // This native hit code lets Windows handle the click and show Snap Layouts on hover.
                handled = true;
                return new IntPtr(HtMaxButton);
            }
        }
        else if (message == WmNcMouseMove && wParam.ToInt32() == HtMaxButton)
        {
            if (btnMaximize.Tag == null)
            {
                btnMaximize.Tag = "SnapHover";
                var tracking = new MouseTracking { Size = (uint)Marshal.SizeOf<MouseTracking>(), Flags = TrackNonClientLeave, Window = hwnd };
                _ = TrackMouseEvent(ref tracking);
            }
        }
        else if (message == WmNcMouseMove || message == WmNcMouseLeave)
            btnMaximize.Tag = null;

        return IntPtr.Zero;
    }

    private static void LabelTitleButton(Button button, string label)
    {
        button.ToolTip = label;
        AutomationProperties.SetName(button, label);
    }

    private void UpdateTitleBarLanguage()
    {
        projectsTitle.Text = T("Projelerim", "My projects");
        settingsTitle.Text = T("Ayarlar", "Settings");
        LabelTitleButton(btnProjects, projectsTitle.Text);
        LabelTitleButton(btnSettings, settingsTitle.Text);
        LabelTitleButton(btnMinimize, T("Simge durumuna küçült", "Minimize"));
        LabelTitleButton(btnClose, T("Kapat", "Close"));
        UpdateMaximizeLabel();
        settingsVersion.Text = $"{T("Sürüm", "Version")} {typeof(MainWindow).Assembly.GetName().Version?.ToString(3)}";
    }

    private void UpdateMaximizeLabel()
    {
        bool maximized = WindowState == WindowState.Maximized;
        btnMaximize.Content = maximized ? "\uE923" : "\uE922";
        btnMaximize.Tag = null;
        LabelTitleButton(btnMaximize, maximized ? T("Önceki boyuta dön", "Restore") : T("Ekranı kapla", "Maximize"));
    }

    private void Minimize_Click(object sender, RoutedEventArgs e) => SystemCommands.MinimizeWindow(this);

    private void Maximize_Click(object sender, RoutedEventArgs e)
    {
        if (WindowState == WindowState.Maximized) SystemCommands.RestoreWindow(this);
        else SystemCommands.MaximizeWindow(this);
    }

    private void Close_Click(object sender, RoutedEventArgs e) => SystemCommands.CloseWindow(this);

    private void TitleBar_SizeChanged(object sender, SizeChangedEventArgs e)
    {
        double width = e.NewSize.Width;
        projectsTitle.Visibility = settingsTitle.Visibility = width < 535 ? Visibility.Collapsed : Visibility.Visible;
        bool compact = width < 815;
        if (compact == singleLayoutCompact) return;
        singleLayoutCompact = compact;

        Grid.SetColumn(SingleDrawingPanel, compact ? 0 : 2);
        Grid.SetColumn(SingleResultsPanel, compact ? 0 : 4);
        Grid.SetRow(SingleDrawingPanel, compact ? 1 : 0);
        Grid.SetRow(SingleResultsPanel, compact ? 2 : 0);
        SingleInputColumn.MaxWidth = compact ? double.PositiveInfinity : 300;
        SingleDrawingColumn.MinWidth = compact ? 0 : 280;
        SingleResultColumn.MinWidth = compact ? 0 : 240;
        SingleDrawingColumn.Width = compact ? new GridLength(0) : new GridLength(2.34, GridUnitType.Star);
        SingleResultColumn.Width = compact ? new GridLength(0) : new GridLength(1.08, GridUnitType.Star);
        SingleInputGap.Width = SingleResultGap.Width = new GridLength(compact ? 0 : 10);
        SingleMainRow.Height = compact ? GridLength.Auto : new GridLength(1, GridUnitType.Star);
        SingleDrawingPanel.Height = compact ? 405 : double.NaN;
        SingleDrawingPanel.Margin = SingleResultsPanel.Margin = new Thickness(0, compact ? 10 : 0, 0, 0);
        SinglePane.VerticalScrollBarVisibility = compact ? ScrollBarVisibility.Auto : ScrollBarVisibility.Disabled;
        SingleInputsScroll.VerticalScrollBarVisibility = SingleResultsScroll.VerticalScrollBarVisibility = compact
            ? ScrollBarVisibility.Disabled : ScrollBarVisibility.Auto;
    }
}
