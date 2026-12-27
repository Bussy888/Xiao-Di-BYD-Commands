import {
  Mic, House, RotateCw, MonitorOff, Monitor, Moon, Sun, SunMedium, ScanLine, Settings2,
  Snowflake, Thermometer, Fan, RefreshCw, Wind, Waves, ShieldCheck, PanelsTopLeft,
  PanelTopOpen, PanelTopClose, Armchair, CircleGauge, View, CameraOff, Box, Camera,
  Luggage, PlugZap, FoldHorizontal, UnfoldHorizontal, BatteryCharging, BookOpen,
  Lightbulb, LightbulbOff, Palette, Volume2, Volume1, VolumeX, Music2, Pause,
  SkipForward, SkipBack, Bluetooth, ArrowUp, ArrowDown, Plus, Minus, Power,
  ChevronsUp, ChevronsDown, ArrowUpRight, Flame, UserRound,
} from 'lucide-react';

const icons = {
  Mic, House, RotateCw, MonitorOff, Monitor, Moon, Sun, SunMedium, ScanLine, Settings2,
  Snowflake, Thermometer, Fan, RefreshCw, Wind, Waves, ShieldCheck, PanelsTopLeft,
  PanelTopOpen, PanelTopClose, Armchair, CircleGauge, View, CameraOff, Box, Camera,
  Luggage, PlugZap, FoldHorizontal, UnfoldHorizontal, BatteryCharging, BookOpen,
  Lightbulb, LightbulbOff, Palette, Volume2, Volume1, VolumeX, Music2, Pause,
  SkipForward, SkipBack, Bluetooth,
};
const indicators = {
  plus: Plus, minus: Minus, up: ArrowUp, down: ArrowDown, on: Power, off: Power,
  in: ArrowUpRight, 'all-up': ChevronsUp, 'all-down': ChevronsDown,
  open: ArrowUp, close: ArrowDown, heat: Flame, air: Wind, passenger: UserRound,
};

export default function CommandIcon({ command }) {
  const Icon = icons[command.icon] || Mic;
  const Indicator = indicators[command.indicator];
  return <span className={`command-icon command-icon-${command.category}`} aria-hidden="true">
    <Icon size={24} strokeWidth={1.7}/>
    {command.indicator && <span className={`command-indicator indicator-${command.indicator}`}>
      {Indicator ? <Indicator size={11} strokeWidth={2.4}/> : command.indicator === 'front' ? 'D' : command.indicator === 'rear' ? 'T' : command.indicator}
    </span>}
  </span>;
}
