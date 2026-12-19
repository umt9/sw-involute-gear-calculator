using GearCalculator;
using System.Diagnostics;
using System.Text.Json;
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;

static void Check(bool ok, string message)
{
    if (!ok) throw new InvalidOperationException(message);
}

static void Benchmark(string name, int count, Action run)
{
    run(); // Exclude initial compilation and cache setup.
    var times = new double[count];
    long allocated = GC.GetAllocatedBytesForCurrentThread();
    for (int i = 0; i < count; i++)
    {
        var start = Stopwatch.GetTimestamp();
        run();
        times[i] = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
    }
    long bytes = (GC.GetAllocatedBytesForCurrentThread() - allocated) / count;
    Array.Sort(times);
    Console.WriteLine($"{name} | n={count} median={times[count/2]:F4} ms max={times[^1]:F4} ms allocated={bytes} B/call");
}

var worst = new WorkshopJob(1, WorkshopKind.ExternalSpur, 10000, 1999, 2000, 0.01, null, false);
Benchmark("Validate 1999/2000", 9, () => Check(WorkshopEngine.IsValidJob(worst), "Valid pair rejected"));
Benchmark("Select 3..300", 15, () => {
    var rows = WorkshopEngine.Plan(WorkshopKind.ExternalSpur, 2, 0, 60, 2, .1, .02, 3, 300);
    Check(rows.Count == 30 && rows[0] is { Teeth1: 20, Teeth2: 40 }, "Bad ranking");
});
static void Traverse(IReadOnlyList<GearPoint> points)
{
    double total = 0;
    foreach (var point in points) total += Math.Abs(point.X) + Math.Abs(point.Y);
    Check(total > 0 && double.IsFinite(total), "Invalid sampled coordinates");
}

Benchmark("Outline z=2000 m=10000 angle=0.01", 5, () => {
    var data = GearEngine.Calculate(new GearInput(GearType.Spur, 10000, 2000, PressureAngle: .01));
    Check(data.SpurProfile!.Outline.Count > 2000, "Empty outline");
    Traverse(data.SpurProfile.Outline);
});
Benchmark("Preview z=2000 m=10000 angle=0.01", 9, () => {
    var data = GearEngine.Calculate(new GearInput(GearType.Spur, 10000, 2000, PressureAngle: .01));
    Check(data.SpurProfile!.PreviewOutline.Count > 2000, "Empty preview");
    Traverse(data.SpurProfile.PreviewOutline);
});

// Compare bounded ranking with exhaustive, stable sorting. Cover ties and exact tolerances.
int plans = 0;
foreach (WorkshopKind kind in Enum.GetValues<WorkshopKind>())
foreach (int max in new[] { 4, 15, 47, 300 })
foreach (double tolerance in new[] { 0, .1 })
foreach (double pressure in new[] { 20d, 35d, 36d, 42d })
{
    if (pressure != 20 && kind is WorkshopKind.ParallelHelical or WorkshopKind.StraightBevel) continue;
    double angle = kind switch { WorkshopKind.ParallelHelical => 25, WorkshopKind.StraightBevel => 90, _ => 0 };
    var ordered = WorkshopEngine.Plan(kind, 2, angle, 60, 2, tolerance, tolerance, 3, max, pressure);
    var drawable = Enumerable.Range(3, max - 2).Where(z => WorkshopEngine.IsValidJob(
        new WorkshopJob(1, WorkshopKind.ExternalSpur, 2, z, null, pressure, null, false))).ToHashSet();
    var full = from a in Enumerable.Range(3, max - 2)
               from b in Enumerable.Range(3, max - 2)
               where kind != WorkshopKind.InternalSpur || a < b
               where kind != WorkshopKind.InternalSpur || drawable.Contains(a)
               where kind != WorkshopKind.ExternalSpur || drawable.Contains(a) && drawable.Contains(b)
               let gear = WorkshopEngine.Geometry(kind, 2, a, b, angle, 60, 2, tolerance, tolerance)
               orderby gear.WithinTolerance descending,
                   Math.Abs(gear.DistanceError) / (tolerance > 0 ? tolerance : 60) +
                   Math.Abs(gear.RatioError) / (tolerance > 0 ? tolerance : 2),
                   a + b
               select gear;
    Check(ordered.SequenceEqual(full.Take(30)), $"Ordering changed: {kind}, {max}, {tolerance}, {pressure}");
    plans++;
}
Console.WriteLine($"{plans} rankings match exhaustive sorting.");

// A polar sweep and a nonzero, consistently oriented area are prerequisites for later extrusion.
int contours = 0;
using var digest = System.Security.Cryptography.IncrementalHash.CreateHash(
    System.Security.Cryptography.HashAlgorithmName.SHA256);
long vertices = 0;
foreach (double module in new[] { .000001, .001, 2, 5, 6, 10000 })
foreach (int teeth in new[] { 3, 8, 12, 17, 18, 20, 36, 121, 241, 1999, 2000 })
foreach (double angle in new[] { .000001, 14.5, 20, 30, 44.999999 })
{
    GearData gear;
    try { gear = GearEngine.Calculate(new GearInput(GearType.Spur, module, teeth, PressureAngle: angle)); }
    catch (ArgumentException e) when (e.ParamName == "profile") { continue; }
    var profile = gear.SpurProfile!;
    var preview = profile.PreviewOutline;
    var cad = profile.Outline;
    Check(preview.Count <= cad.Count && ReferenceEquals(cad, profile.Outline), "CAD samples must be reusable");
    foreach (var points in new[] { preview, cad })
    {
        Check(points.Count % teeth == 0, "Unequal sectors");
        double sweep = 0, twiceArea = 0, min = double.PositiveInfinity, max = 0;
        for (int j = 0; j < points.Count; j++)
        {
            var a = points[j];
            var b = points[(j + 1) % points.Count];
            double radius = Math.Sqrt(a.X * a.X + a.Y * a.Y);
            min = Math.Min(min, radius);
            max = Math.Max(max, radius);
            double cross = a.X * b.Y - a.Y * b.X;
            double turn = Math.Atan2(cross, a.X * b.X + a.Y * b.Y);
            // At very small pressure angles the root gap approaches half a tooth pitch.
            // Apply the same absolute angular roundoff allowance to both bounds.
            if (!(a != b && turn >= -1e-12 && turn <= Math.PI / teeth + 1e-12))
                throw new InvalidOperationException($"Edge {j}/{points.Count} z={teeth} m={module} angle={angle} a={a} b={b} turn={turn:R} limit={Math.PI / teeth:R}");
            twiceArea += cross;
            sweep += turn;
        }
        Check(Math.Abs(sweep - Math.Tau) < 1e-8 && twiceArea > 0, "Invalid winding");
        Check(Math.Abs(2 * min / gear.RootDiameter - 1) < 1e-10 &&
              Math.Abs(2 * max / gear.OuterDiameter - 1) < 1e-10, "Tip/root radius drift");
        int visited = 0;
        var buffer = new GearPoint[1024];
        foreach (var point in points)
        {
            Check(point == points[visited], "CAD export differs from indexed outline");
            buffer[visited++ % buffer.Length] = point;
            if (visited % buffer.Length == 0)
                digest.AppendData(System.Runtime.InteropServices.MemoryMarshal.AsBytes(buffer.AsSpan()));
        }
        Check(visited == points.Count, "Missing outline vertices");
        digest.AppendData(System.Runtime.InteropServices.MemoryMarshal.AsBytes(buffer.AsSpan(0, visited % buffer.Length)));
        vertices += points.Count;
    }
    contours++;
}
Console.WriteLine($"{contours} profile pairs checked for winding, edges and radii ({vertices} vertices).");

Console.WriteLine("Coordinates: " + Convert.ToHexString(digest.GetHashAndReset()));
if (args.Length == 0) return;

long checks = 0;
double maxError = 0;
int accepted = 0, rejected = 0, measurements = 0;
var clock = Stopwatch.StartNew();
void Near(double expected, double actual, string field)
{
    double error = Math.Abs(expected - actual) / Math.Max(1, Math.Abs(expected));
    if (!double.IsFinite(error) || error > 1e-10)
        throw new InvalidOperationException($"Case {accepted + rejected + measurements} {field}: expected {expected:R}, got {actual:R}");
    maxError = Math.Max(error, maxError);
    checks++;
}

foreach (string line in File.ReadLines(args[0]))
{
    using var json = JsonDocument.Parse(line);
    var row = json.RootElement;
    double Get(string key) => row.GetProperty(key).GetDouble();
    var z1 = row.GetProperty("teeth1").GetInt32();
    if (row.TryGetProperty("candidates", out var candidates))
    {
        var ranked = WorkshopEngine.Measure(z1, Get("diameter"), Get("tolerance")).ToArray();
        Check(ranked.Length == candidates.GetArrayLength(), "Candidate count");
        for (int i = 0; i < ranked.Length; i++)
        {
            Near(candidates[i].GetProperty("module").GetDouble(), ranked[i].Module, "Module order");
            Near(candidates[i].GetProperty("expectedDiameter").GetDouble(), ranked[i].Diameter, "Diameter");
            Near(candidates[i].GetProperty("error").GetDouble(), ranked[i].Error, "Residual");
            Check(candidates[i].GetProperty("withinTolerance").GetBoolean() == ranked[i].WithinTolerance, "Tolerance");
        }
        measurements++;
        continue;
    }
    int z2 = row.GetProperty("teeth2").GetInt32();
    var adjusted = row.TryGetProperty("shift", out var shift);
    var job = new WorkshopJob(adjusted ? 2 : 1, WorkshopKind.ExternalSpur, Get("module"), z1, z2, Get("angle"), null, false,
        ProfileShift: adjusted ? shift.GetDouble() : 0, Backlash: adjusted ? Get("backlash") : 0);
    bool valid = WorkshopEngine.IsValidJob(job);
    string? serialized = row.GetProperty("job").GetString();
    if (valid != (serialized is not null))
        throw new InvalidOperationException($"Profile mismatch at {z1}/{z2}, m={job.Module}, angle={job.PressureAngle}");
    var pair = WorkshopEngine.Geometry(job.Kind, job.Module, z1, z2, 0);
    var common = SpurPair.spurGeometry(job.Module, z1, z2, job.PressureAngle, job.ProfileShift, job.Backlash);
    Near(Get("toothThickness2"), common.toothThickness2, "Wheel thickness");
    Near(Get("pitch"), common.toothThickness + common.toothThickness2 + job.Backlash, "Pitch closure");
    Near(Get("contactRatio"), common.contactRatio, "Contact ratio");
    Near(Get("toothThickness"), common.toothThickness, "Tooth thickness");
    Near(Get("db1"), common.db1, "Shared base d1");
    Near(Get("db2"), common.db2, "Shared base d2");
    Near(Get("ratio"), pair.Ratio, "Ratio");
    Near(Get("center"), pair.Distance, "Center");
    if (!valid) { rejected++; continue; }
    using var stream = new MemoryStream(System.Text.Encoding.UTF8.GetBytes(serialized!));
    var loaded = WorkshopEngine.ReadJob(stream);
    Check(loaded == job, "Serialized Windows job changed a value.");
    foreach (int i in new[] { 1, 2 })
    {
        var gear = GearEngine.Calculate(WorkshopEngine.GearForJob(loaded, i == 2)!);
        Near(Get("d" + i), gear.PitchDiameter, "Pitch diameter");
        Near(Get("da" + i), gear.OuterDiameter, "Outside diameter");
        Near(Get("df" + i), gear.RootDiameter, "Root diameter");
        Near(Get("db" + i), gear.BaseDiameter, "Base diameter");
        Near(Get("pitch"), gear.Pitch, "Pitch");
        Near(Get(i == 1 ? "toothThickness" : "toothThickness2"), gear.ToothThickness, "CAD thickness");
        Check(gear.UndercutRisk == row.GetProperty("undercutGears").EnumerateArray().Any(z => z.GetInt32() == i),
            "Undercut threshold mismatch");
    }
    accepted++;
}
Check(accepted > 1000 && rejected > 0 && measurements > 0, "Incomplete test corpus");
Console.WriteLine($"Compared {accepted} valid pairs, {rejected} blocked pairs and {measurements} measurements. {checks} numeric checks, max scaled error={maxError:E3}. Elapsed {clock.Elapsed.TotalSeconds:F2}s.");
