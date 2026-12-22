using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace GearCalculator;

public partial class MainWindow
{
    private WebView2? mechanismView;
    private readonly RotateTransform gearRotation = new();
    private readonly System.Windows.Threading.DispatcherTimer spinTimer = new() { Interval = TimeSpan.FromMilliseconds(16) };
    private readonly System.Diagnostics.Stopwatch spinTime = new();
    private string requestedPage = "planet";

    private void UpdatePlayLabel() => btnPlay.Content = spinTimer.IsEnabled
        ? T("Ⅱ Duraklat", "Ⅱ Pause") : T("▶ Oynat", "▶ Play");

    private void StopRotation()
    {
        spinTimer.Stop();
        UpdatePlayLabel();
    }

    private void Play_Click(object sender, RoutedEventArgs e)
    {
        if (spinTimer.IsEnabled) { StopRotation(); return; }
        spinTime.Restart();
        spinTimer.Start();
        UpdatePlayLabel();
    }

    private void EnableRotation()
    {
        Closed += (_, _) => spinTimer.Stop();
        spinTimer.Tick += (_, _) =>
        {
            if (!SinglePane.IsVisible || previewGear == null || WindowState == WindowState.Minimized)
            {
                StopRotation();
                return;
            }
            gearRotation.Angle = (gearRotation.Angle + 30 * Math.Min(.08, spinTime.Elapsed.TotalSeconds)) % 360;
            spinTime.Restart();
        };
        double Angle(Point p) => Math.Atan2(p.Y - GearCanvas.ActualHeight / 2,
            p.X - GearCanvas.ActualWidth / 2) * 180 / Math.PI;
        double offset = 0;
        GearCanvas.MouseLeftButtonDown += (_, e) =>
        {
            StopRotation();
            offset = gearRotation.Angle - Angle(e.GetPosition(GearCanvas));
            GearCanvas.CaptureMouse();
        };
        GearCanvas.MouseMove += (_, e) =>
        {
            if (!GearCanvas.IsMouseCaptured) return;
            gearRotation.CenterX = GearCanvas.ActualWidth / 2;
            gearRotation.CenterY = GearCanvas.ActualHeight / 2;
            gearRotation.Angle = Angle(e.GetPosition(GearCanvas)) + offset;
        };
        GearCanvas.MouseLeftButtonUp += (_, _) => GearCanvas.ReleaseMouseCapture();
        GearCanvas.SizeChanged += (_, _) =>
        {
            gearRotation.CenterX = GearCanvas.ActualWidth / 2;
            gearRotation.CenterY = GearCanvas.ActualHeight / 2;
        };
    }

    private void Mechanisms_Click(object sender, RoutedEventArgs e) => MechanismMenu.IsOpen = true;
    private void Settings_Click(object sender, RoutedEventArgs e) => SettingsMenu.IsOpen = true;

    private void Projects_Click(object sender, RoutedEventArgs e)
    {
        if (MechanismPane.IsVisible && mechanismView?.CoreWebView2 is { } core)
        {
            _ = core.ExecuteScriptAsync("window.openLibrary?.()");
            return;
        }
        if (WorkshopPane.IsVisible)
            WorkshopPane.ManageProjects.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        else
            ProjectShelf.IsExpanded = !ProjectShelf.IsExpanded;
        if (ProjectShelf.IsExpanded) ProjectShelf.BringIntoView();
    }

    private void WebTab_Click(object sender, RoutedEventArgs e)
    {
        requestedPage = (string)((Button)sender).Tag;
        ShowMechanisms();
    }

    private void HighlightPage(string page)
    {
        if (MechanismPane.Visibility != Visibility.Visible) return;
        SetTabStyle(btnMechanisms, page is "pair" or "planet");
        SetTabStyle(btnMeasure, page == "measure");
        SetTabStyle(btnWorkshopTab, page == "rpm");
        SetTabStyle(btnPair, page == "pair");
        SetTabStyle(btnPlanet, page == "planet");
    }

    private void SyncMechanismTheme()
    {
        if (mechanismView?.CoreWebView2 is not { } core) return;
        string dark = isLightTheme ? "false" : "true";
        _ = core.ExecuteScriptAsync($"if(document.querySelector('#theme-toggle')?.checked === !{dark}) document.querySelector('#theme-toggle').click()");
    }

    private async void ShowMechanisms()
    {
        SinglePane.Visibility = WorkshopPane.Visibility = Visibility.Collapsed;
        MechanismPane.Visibility = Visibility.Visible;
        SetTabStyle(btnSingleTab, false);
        StopRotation();
        MechanismMenu.IsOpen = false;
        HighlightPage(requestedPage);
        if (mechanismView != null)
        {
            if (mechanismView.CoreWebView2 is { } ready)
                _ = ready.ExecuteScriptAsync($"location.hash='{requestedPage}'");
            return;
        }
        var view = mechanismView = new WebView2();
        MechanismPane.Children.Clear();
        MechanismPane.Children.Add(view);
        try
        {
            var root = Environment.GetCommandLineArgs().Contains("--portable")
                ? AppContext.BaseDirectory
                : Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            var env = await CoreWebView2Environment.CreateAsync(null,
                System.IO.Path.Combine(root, "DisliAtolyesi", "Mechanisms360"));
            if (!IsLoaded) return;
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed = false;
            core.NewWindowRequested += (_, e) => e.Handled = true;
            const string origin = "https://mechanisms.example/";
            core.NavigationStarting += (_, e) => e.Cancel = !e.Uri.StartsWith(origin, StringComparison.Ordinal);
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (_, e) =>
            {
                string name = new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
                if (name == "") name = "index.html";
                string? type = name switch
                {
                    "index.html" => "text/html",
                    "app.js" or "theme.js" or "shell.js" => "text/javascript",
                    "style.css" => "text/css",
                    _ => null
                };
                if (type == null || !e.Request.Uri.StartsWith(origin, StringComparison.Ordinal))
                {
                    e.Response = env.CreateWebResourceResponse(null, 404, "Not found", "");
                    return;
                }
                using var data = typeof(MainWindow).Assembly.GetManifestResourceStream("mechanisms." + name);
                if (data == null) { e.Response = env.CreateWebResourceResponse(null, 404, "Missing", ""); return; }
                var stream = new System.IO.MemoryStream();
                if (name == "index.html")
                {
                    using var reader = new System.IO.StreamReader(data);
                    var html = reader.ReadToEnd();
                    if (!IsTurkish) html = html.Replace("<html lang=\"tr\">", "<html lang=\"en\">");
                    stream.Write(System.Text.Encoding.UTF8.GetBytes(html));
                }
                else data.CopyTo(stream);
                stream.Position = 0;
                e.Response = env.CreateWebResourceResponse(stream, 200, "OK", "Content-Type: " + type + "; charset=utf-8\r\nCache-Control: no-store");
            };
            core.NavigationCompleted += (_, _) => SyncMechanismTheme();
            core.WebMessageReceived += (_, e) =>
            {
                if (e.Source.StartsWith(origin, StringComparison.Ordinal) &&
                    e.TryGetWebMessageAsString() is string page && page is "pair" or "measure" or "planet" or "rpm")
                    HighlightPage(page);
            };
            core.Navigate(origin + "index.html#" + requestedPage);
        }
        catch (Exception ex)
        {
            view.Dispose();
            mechanismView = null;
            MechanismPane.Children.Clear();
            MechanismPane.Children.Add(new TextBlock {
                Text = T("Mekanizmalar açılamadı. WebView2 çalışma zamanını kontrol edin.",
                    "Cannot open mechanisms. Check the WebView2 runtime.") + " " + ex.Message,
                Margin = new Thickness(24), TextWrapping = TextWrapping.Wrap, Foreground = BrushFor("TextBrush")
            });
        }
    }
}
