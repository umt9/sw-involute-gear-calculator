using System.Globalization;

namespace GearCalculator;

internal static class GearInputText
{
    public static bool TryReadToothCount(string input, out int teeth)
    {
        teeth = 0;
        ReadOnlySpan<char> value = input.AsSpan().Trim();
        int separator = value.IndexOfAny('.', ',');
        if (separator >= 0)
        {
            ReadOnlySpan<char> fraction = value[(separator + 1)..];
            if (fraction.IsEmpty || fraction.ContainsAnyExcept('0')) return false;
            value = value[..separator];
        }

        return int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out teeth);
    }

    public static bool TryReadNumber(string input, out double value) =>
        double.TryParse(input.Trim().Replace(',', '.').Replace('−', '-'),
            NumberStyles.AllowDecimalPoint | NumberStyles.AllowLeadingSign | NumberStyles.AllowExponent,
            CultureInfo.InvariantCulture, out value) && double.IsFinite(value);
}
