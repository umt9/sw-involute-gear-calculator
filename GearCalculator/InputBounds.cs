using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;

namespace GearCalculator;

public partial class MainWindow
{
    private GearData? lastDrawing;
    private static bool InRange(string name, string raw, double module, bool bevel)
    {
        if (name is "txtTeeth" or "MeasureTeeth" or "PlanMin" or "PlanMax")
            return GearNumbers.TryReadTeeth(raw, name is "PlanMin" or "PlanMax" ? 300 : GearEngine.MaximumGearTeeth, out _);
        if (!GearNumbers.TryRead(raw, out double v)) return false;
        return name switch
        {
            "txtModule" or "PlanModule" => v is >= WorkshopEngine.MinimumModule and <= WorkshopEngine.MaximumModule,
            "txtPressure" or "MeasureAngle" or "PlanAngle" => v is > 0 and < WorkshopEngine.MaximumPressureAngle,
            "txtShift" or "PlanShift" => v is >= -.5 and <= .5,
            "txtBacklash" or "PlanBacklash" => v >= 0 && (module <= 0 || v < Math.PI * module),
            "txtHelixAngle" => v is > -90 and < 90,
            "txtBevel" => v is > 0 and < 90,
            "PlanArrangementAngle" => v >= WorkshopEngine.MinimumArrangementAngle && v <= (bevel ? 90 : 60),
            "MeasureDiameter" or "PlanDistance" or "PlanRatio" => v is > 0 and <= 1_000_000,
            "MeasureTolerance" or "PlanDistanceTolerance" or "PlanRatioTolerance" => v is >= 0 and <= 1_000_000,
            _ => v >= 0
        };
    }

    private bool FitsCurrentGear(TextBox field, string raw)
    {
        if (field != txtBore && field != txtKeyWidth && field != txtKeyDepth && field != txtPipeDia) return true;
        if (!GearNumbers.TryRead(raw, out var value) || value==0) return true;
        double Read(TextBox f, double fallback = 0) => GearNumbers.TryRead(f.Text, out var v) ? v : fallback;
        if (!GearNumbers.TryReadTeeth(txtTeeth.Text, GearEngine.MaximumGearTeeth, out var z)) return true;
        var m = Read(txtModule);
        if (m<=0) return true;
        var type=(GearType)cmbGearType.SelectedIndex;
        double beta=type is GearType.Helical or GearType.Internal ? Read(txtHelixAngle) : 0;
        double pitch=m*z/Math.Cos(beta*Math.PI/180);
        if(type==GearType.Internal) return field!=txtPipeDia || value>pitch+2.5*m;
        double height=type==GearType.Bevel ? m*Math.Cos(Read(txtBevel,45)*Math.PI/180) : m;
        double root=pitch-2.5*height+(type==GearType.Spur?2*m*Read(txtShift):0);
        if(field==txtBore)return value<root;
        double bore=Read(txtBore);
        if(field==txtKeyWidth && bore>0 && value>=bore)return false;
        double width=field==txtKeyWidth?value:Read(txtKeyWidth);
        double depth=field==txtKeyDepth?value:Read(txtKeyDepth);
        return double.Hypot(width, bore+2*depth)<root;
    }

    private void InstallInputBounds()
    {
        var w=WorkshopPane;
        TextBox[] extra=[w.MeasureTeeth,w.MeasureDiameter,w.MeasureTolerance,w.MeasureAngle,
            w.PlanMin,w.PlanMax,w.PlanModule,w.PlanAngle,w.PlanDistance,w.PlanRatio,w.PlanDistanceTolerance,
            w.PlanRatioTolerance,w.PlanArrangementAngle,w.PlanShift,w.PlanBacklash];
        foreach(var box in DraftFields.Concat(extra))
        {
            string prior=box.Text;
            bool Allowed(string raw)
            {
                var mod=box==w.PlanBacklash?w.PlanModule:txtModule;
                GearNumbers.TryRead(mod.Text,out double m);
                return InRange(box.Name,raw,m,(WorkshopKind)w.PlanKind.SelectedIndex==WorkshopKind.StraightBevel)
                    && FitsCurrentGear(box,raw);
            }
            string Proposed(string insert) => box.Text.Remove(box.SelectionStart,box.SelectionLength).Insert(box.SelectionStart,insert);
            bool Partial(string s)
            {
                bool teeth=box==txtTeeth || box==w.MeasureTeeth || box==w.PlanMin || box==w.PlanMax;
                if(teeth)return s.Length==1 && s[0] is '0' or '1' or '2';
                if(s.StartsWith('-') || s.StartsWith('−')){
                    if(box!=txtHelixAngle && box!=txtShift && box!=w.PlanShift)return false;
                    if(s.Length==1)return true;
                }
                if(s.EndsWith('.')||s.EndsWith(','))return Allowed(s+"0") || Allowed(s+"1") || s is "." or "," or "-." or "-,";
                if(!GearNumbers.TryRead(s,out double v))return false;
                if (v==0 || (box==txtPipeDia && v>0))return true;
                return v>0 && (box==txtModule || box==w.PlanModule || box==w.PlanArrangementAngle) && v<1;
            }
            void Commit()
            {
                if (string.IsNullOrWhiteSpace(box.Text) && (box==txtWidth || box==txtBore ||
                    box==txtKeyWidth || box==txtKeyDepth || box==txtPipeDia))return;
                if(!Allowed(box.Text))box.Text=prior;
                else prior=box.Text;
            }
            box.GotKeyboardFocus += (_,_)=>prior=box.Text;
            box.LostKeyboardFocus += (_,_)=>Commit();
            box.PreviewKeyDown += (_,e)=>{if(e.Key==Key.Enter)Commit();};
            box.PreviewTextInput += (_,e)=>{
                var candidate=Proposed(e.Text);
                if(!Allowed(candidate) && !Partial(candidate))e.Handled=true;
            };
            DataObject.AddPastingHandler(box,(_,e)=>{
                if(e.DataObject.GetData(DataFormats.UnicodeText) is not string text || !Allowed(Proposed(text)))
                    e.CancelCommand();
            });
            box.AllowDrop=false;
        }
    }
}
