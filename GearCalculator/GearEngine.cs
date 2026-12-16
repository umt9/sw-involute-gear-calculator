using System;
using System.Globalization;
using System.Text.Json.Serialization;

namespace GearCalculator;

public enum GearType { Spur, Helical, Internal, Bevel }

public sealed record GearInput(GearType Type, double Module, int Teeth, double Width = 0,
    double Bore = 0, double KeywayWidth = 0, double KeywayDepth = 0, double HelixAngle = 0,
    double PipeDiameter = 0, double PressureAngle = 20, double BevelPitchAngle = 45,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] double ProfileShift = 0,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] double Backlash = 0);

public class GearData
{
    public GearType Type { get; init; }
    public double Module { get; init; }
    public double Teeth { get; init; }
    public double Width { get; init; }
    public double HelixAngle { get; init; }
    public string GearType { get; init; } = "";
    public double Bore { get; init; }
    public double KeywayWidth { get; init; }
    public double KeywayDepth { get; init; }
    public double PipeDiameter { get; init; }
    public double NormalPressureAngle { get; init; }
    public double TransversePressureAngle { get; init; }
    public double BevelPitchAngle { get; init; }
    public double Pitch { get; init; }
    public double TransversePitch { get; init; }
    public double PitchDiameter { get; init; }
    public double ToothThickness { get; init; }
    public double OuterDiameter { get; init; }
    public double RootDiameter { get; init; }
    public double BaseDiameter { get; init; }
    public double BaseRadius => BaseDiameter / 2;
    public double? T1 { get; init; }
    public double? T2 { get; init; }
    public bool UndercutRisk { get; init; }
    public SpurProfile? SpurProfile { get; init; }
    public string SwEquationX { get; init; } = "";
    public string SwEquationY { get; init; } = "";
}

public static class GearEngine
{
    private const double RadiansPerDegree = Math.PI / 180;
    internal const int MaximumGearTeeth = 2000;

    private static readonly double UndercutThreshold = 2 - 8 * (Math.BitIncrement(1d) - 1d);

    public static GearData Calculate(GearInput input) => Calculate(input, input.Type.ToString());

    public static GearData Calculate(double mn, double z, double b, double bore, double kw,
        double kd, double beta, double pipeDia, string type)
    {
        if (!double.IsFinite(z) || z != Math.Truncate(z) || z < int.MinValue || z > int.MaxValue)
            throw new ArgumentException("Teeth must be a whole number.", nameof(z));

        GearType gearType = type switch
        {
            "Spur Gear" or "Düz Dişli" or "Spur" => GearType.Spur,
            "Helical Gear" or "Helisel Dişli" or "Helical" => GearType.Helical,
            "Internal Gear" or "İç Dişli" or "Internal" => GearType.Internal,
            "Bevel Gear" or "Konik Dişli" or "Bevel" => GearType.Bevel,
            _ => throw new ArgumentException("Unknown gear type.", nameof(type))
        };
        return Calculate(new GearInput(gearType, mn, (int)z, b, bore, kw, kd, beta, pipeDia), type);
    }

    private static GearData Calculate(GearInput input, string typeLabel)
    {
        Validate(input);
        bool internalGear = input.Type == GearType.Internal;
        bool bevel = input.Type == GearType.Bevel;
        double beta = input.Type is GearType.Helical or GearType.Internal ? input.HelixAngle : 0;
        double cosHelix = Math.Cos(beta * RadiansPerDegree);
        double normalAngle = input.PressureAngle * RadiansPerDegree;
        double transverseAngle = Math.Atan(Math.Tan(normalAngle) / cosHelix);
        double transverseModule = input.Module / cosHelix;
        double pitch = transverseModule * input.Teeth;

        // Standard full-depth proportions. Bevel dimensions refer to the large end only.
        double height = input.Module * (bevel ? Math.Cos(input.BevelPitchAngle * RadiansPerDegree) : 1);
        double tip = internalGear ? pitch - 2 * height : pitch + 2 * height;
        double root = internalGear ? pitch + 2.5 * height : pitch - 2.5 * height;
        double baseDiameter = pitch * Math.Cos(transverseAngle);
        double thickness = 0;
        if (input.Type == GearType.Spur)
        {
            var member = SpurPair.spurMember(input.Module, input.Teeth, input.PressureAngle, input.ProfileShift, input.Backlash);
            (pitch, baseDiameter, tip, root, thickness) = member;
            if (!SpurPair.hasSpurProfile(input.Module, input.Teeth, input.PressureAngle, input.ProfileShift, input.Backlash))
                throw new ArgumentException("Invalid root or overlapping tooth flanks.", "profile");
        }
        ValidateClearances(input, internalGear, root);

        SpurProfile? profile = input.Type == GearType.Spur
            ? SpurProfile.Create(input.Teeth, input.Module, pitch / 2, baseDiameter / 2, root / 2, tip / 2, thickness)
            : null;

        string radius = (baseDiameter / 2).ToString("G17", CultureInfo.InvariantCulture);
        return new GearData
        {
            Type = input.Type,
            GearType = typeLabel,
            Module = input.Module,
            Teeth = input.Teeth,
            Width = input.Width,
            HelixAngle = beta,
            Bore = internalGear ? 0 : input.Bore,
            KeywayWidth = internalGear ? 0 : input.KeywayWidth,
            KeywayDepth = internalGear ? 0 : input.KeywayDepth,
            PipeDiameter = internalGear ? input.PipeDiameter : 0,
            BevelPitchAngle = bevel ? input.BevelPitchAngle : 0,
            Pitch = Math.PI * input.Module,
            TransversePitch = Math.PI * transverseModule,
            PitchDiameter = pitch,
            ToothThickness = thickness,
            OuterDiameter = tip,
            RootDiameter = root,
            BaseDiameter = baseDiameter,
            NormalPressureAngle = input.PressureAngle,
            TransversePressureAngle = transverseAngle / RadiansPerDegree,
            T1 = profile?.T1,
            T2 = profile?.T2,
            SpurProfile = profile,
            // At 30° and 8 teeth the mathematical limit is exactly met.
            UndercutRisk = profile != null && input.Teeth * Math.Pow(Math.Sin(input.PressureAngle * Math.PI / 180), 2)
                < UndercutThreshold - 2 * input.ProfileShift,
            SwEquationX = $"X(t) = {radius} * (cos(t) + t * sin(t))",
            SwEquationY = $"Y(t) = {radius} * (sin(t) - t * cos(t))"
        };
    }

    private static void Validate(GearInput input)
    {
        if (!Enum.IsDefined(input.Type)) throw new ArgumentException("Unknown gear type.", nameof(input.Type));
        if ((input.ProfileShift != 0 || input.Backlash != 0) &&
            (input.Type != GearType.Spur || !SpurPair.validAdjustment(input.Module, input.ProfileShift, input.Backlash)))
            throw new ArgumentException("Invalid shift or backlash.", nameof(input.ProfileShift));
        if (!double.IsFinite(input.Module) || input.Module < 0.000001 || input.Module > 10000)
            throw new ArgumentException("Module must be between 0.000001 and 10000 mm.", nameof(input.Module));
        if (input.Teeth is < 3 or > MaximumGearTeeth)
            throw new ArgumentException("Teeth must be between 3 and 2000.", nameof(input.Teeth));
        if (!double.IsFinite(input.PressureAngle) || input.PressureAngle <= 0 || input.PressureAngle >= 45)
            throw new ArgumentException("Pressure angle must be between 0 and 45 degrees (exclusive).", nameof(input.PressureAngle));
        if (!double.IsFinite(input.HelixAngle) || Math.Abs(input.HelixAngle) >= 90)
            throw new ArgumentException("Helix angle must be between −90 and 90 degrees (exclusive).", nameof(input.HelixAngle));
        if (input.Type == GearType.Bevel &&
            (!double.IsFinite(input.BevelPitchAngle) || input.BevelPitchAngle <= 0 || input.BevelPitchAngle >= 90))
            throw new ArgumentException("Bevel pitch cone angle must be between 0 and 90 degrees (exclusive).", nameof(input.BevelPitchAngle));

        Nonnegative(input.Width, nameof(input.Width));
        Nonnegative(input.Bore, nameof(input.Bore));
        Nonnegative(input.KeywayWidth, nameof(input.KeywayWidth));
        Nonnegative(input.KeywayDepth, nameof(input.KeywayDepth));
        Nonnegative(input.PipeDiameter, nameof(input.PipeDiameter));
    }

    private static void Nonnegative(double value, string parameter)
    {
        if (!double.IsFinite(value) || value < 0)
            throw new ArgumentException("Dimensions must be finite and nonnegative.", parameter);
    }

    private static void ValidateClearances(GearInput input, bool internalGear, double root)
    {
        if (internalGear)
        {
            if (input.PipeDiameter > 0 && input.PipeDiameter <= root)
                throw new ArgumentException("Pipe outer diameter must exceed the root diameter.", nameof(input.PipeDiameter));
            return;
        }

        if (input.Bore >= root)
            throw new ArgumentException("Bore diameter must be smaller than the root diameter.", nameof(input.Bore));
        if (input.KeywayWidth == 0 && input.KeywayDepth == 0) return;
        if (input.Bore == 0 || input.KeywayWidth == 0 || input.KeywayDepth == 0 || input.KeywayWidth >= input.Bore)
            throw new ArgumentException("A keyway requires a bore, positive depth, and width smaller than the bore diameter.", nameof(input.KeywayWidth));

        double cornerRadius = double.Hypot(input.KeywayWidth / 2, input.Bore / 2 + input.KeywayDepth);
        if (cornerRadius >= root / 2)
            throw new ArgumentException("The keyway must fit inside the root circle.", nameof(input.KeywayDepth));
    }
}
