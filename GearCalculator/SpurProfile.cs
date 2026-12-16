using System;
using System.Collections.Generic;

namespace GearCalculator;

public readonly record struct GearPoint(double X, double Y);

public sealed class SpurProfile
{
    public const string RootTreatment = "Below-base flanks use radial extensions to the root circle; root arcs are not cutter-generated fillets. Reference geometry only.";

    // Keep analytic geometry independent of the mesh resolution used by each consumer.
    private sealed record Samples(IReadOnlyList<GearPoint> Outline, IReadOnlyList<GearPoint> Left, IReadOnlyList<GearPoint> Right);
    private readonly Lazy<Samples> cad;
    private readonly Lazy<Samples> preview;
    public IReadOnlyList<GearPoint> Outline => cad.Value.Outline;
    public IReadOnlyList<GearPoint> LeftFlank => cad.Value.Left;
    public IReadOnlyList<GearPoint> RightFlank => cad.Value.Right;
    internal IReadOnlyList<GearPoint> PreviewOutline => preview.Value.Outline;
    public double LowerFlankBaseAngle { get; }
    public double UpperFlankBaseAngle => -LowerFlankBaseAngle;
    public double ChordTolerance { get; }
    public double T1 { get; }
    public double T2 { get; }

    private SpurProfile(double module, double halfBaseAngle, double t1, double t2, Func<double, Samples> sample)
    {
        LowerFlankBaseAngle = -halfBaseAngle;
        ChordTolerance = Math.Min(0.01, module * 0.002);
        cad = new(() => sample(ChordTolerance));
        // Drawing quality follows the module. Only CAD needs the absolute 0.01 mm cap.
        preview = module <= 5 ? cad : new(() => sample(module * 0.002));
        T1 = t1;
        T2 = t2;
    }

    internal static bool IsFeasible(int teeth, double module, double pressureAngle)
    {
        double pitch = teeth * module;
        double angle = Math.Atan(Math.Tan(pressureAngle * (Math.PI / 180)));
        return Flanks(teeth, pitch / 2, pitch * Math.Cos(angle) / 2,
            (pitch - 2.5 * module) / 2, (pitch + 2 * module) / 2).Valid;
    }

    private static (bool Valid, double HalfBase, double HalfStart, double HalfTip, double T1, double T2)
        Flanks(int teeth, double pitchRadius, double baseRadius,
        double rootRadius, double tipRadius)
    {
        double toothStep = 2 * Math.PI / teeth;
        double startRadius = Math.Max(rootRadius, baseRadius);
        double t1 = InvoluteParameter(startRadius, baseRadius);
        double t2 = InvoluteParameter(tipRadius, baseRadius);
        double pitchT = InvoluteParameter(pitchRadius, baseRadius);
        double halfBase = toothStep / 4 + InvoluteAngle(pitchT);
        double halfStart = halfBase - InvoluteAngle(t1);
        double halfTip = halfBase - InvoluteAngle(t2);
        return (SpurPair.hasFlankClearance(teeth, halfStart, halfTip), halfBase, halfStart, halfTip, t1, t2);
    }

    internal static SpurProfile Create(int teeth, double module, double pitchRadius, double baseRadius,
        double rootRadius, double tipRadius)
    {
        var (valid, halfBase, halfStart, halfTip, t1, t2) = Flanks(teeth, pitchRadius, baseRadius, rootRadius, tipRadius);
        if (!valid)
            throw new ArgumentException("The tooth flanks overlap at the tip or between adjacent roots.", "profile");

        return new SpurProfile(module, halfBase, t1, t2, tolerance =>
            Sample(teeth, baseRadius, rootRadius, tipRadius, halfBase, halfStart, halfTip, t1, t2, tolerance));
    }

    private static Samples Sample(int teeth, double baseRadius, double rootRadius, double tipRadius,
        double halfBase, double halfStart, double halfTip, double t1, double t2, double tolerance)
    {
        double toothStep = Math.Tau / teeth;
        // The maximum norm of the second derivative of the involute is rb*sqrt(1+t2²).
        // Linear interpolation over a parameter width h has error at most h²*max(|f''|)/8.
        double maxCurveDerivative = baseRadius * Math.Sqrt(1 + t2 * t2);
        int flankSteps = Math.Max(1, (int)Math.Ceiling((t2 - t1) * Math.Sqrt(maxCurveDerivative / (8 * tolerance))));
        var lower = new List<GearPoint>(flankSteps + 1);
        var upper = new List<GearPoint>(flankSteps + 1);
        for (int j = 0; j <= flankSteps; j++)
        {
            double t = j == flankSteps ? t2 : t1 + (t2 - t1) * j / flankSteps;
            double radius = baseRadius * Math.Sqrt(1 + t * t);
            GearPoint point = Polar(radius, -halfBase + InvoluteAngle(t));
            lower.Add(point);
            upper.Add(new GearPoint(point.X, -point.Y));
        }

        // Build one counterclockwise tooth sector and omit its closing vertex, shared by the next tooth.
        var sector = new List<GearPoint>();
        bool extendRoot = rootRadius < baseRadius;
        if (extendRoot) sector.Add(Polar(rootRadius, -halfStart));
        sector.AddRange(lower);
        AddArcInterior(sector, tipRadius, -halfTip, halfTip, tolerance);
        for (int j = upper.Count - 1; j >= 0; j--) sector.Add(upper[j]);
        if (extendRoot) sector.Add(Polar(rootRadius, halfStart));
        AddArcInterior(sector, rootRadius, halfStart, toothStep - halfStart, tolerance);

        var outline = new List<GearPoint>(teeth * sector.Count);
        for (int i = 0; i < teeth; i++)
        {
            double angle = i * toothStep;
            double cosine = Math.Cos(angle);
            double sine = Math.Sin(angle);
            foreach (GearPoint point in sector)
                outline.Add(new GearPoint(point.X * cosine - point.Y * sine, point.X * sine + point.Y * cosine));
        }

        return new Samples(outline.AsReadOnly(), lower.AsReadOnly(), upper.AsReadOnly());
    }

    private static double InvoluteParameter(double radius, double baseRadius)
    {
        double ratio = radius / baseRadius;
        return Math.Sqrt(Math.Max(0, (ratio - 1) * (ratio + 1)));
    }

    private static double InvoluteAngle(double t) => t - Math.Atan(t);

    private static GearPoint Polar(double radius, double angle) =>
        new(radius * Math.Cos(angle), radius * Math.Sin(angle));

    private static void AddArcInterior(List<GearPoint> points, double radius,
        double start, double end, double tolerance)
    {
        // Sagitta = 2*r*sin(theta/4)^2 for the chord subtended by theta.
        double maxAngle = 4 * Math.Asin(Math.Sqrt(tolerance / (2 * radius)));
        int steps = Math.Max(1, (int)Math.Ceiling((end - start) / maxAngle));
        for (int i = 1; i < steps; i++)
            points.Add(Polar(radius, start + (end - start) * i / steps));
    }
}
