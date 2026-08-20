import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  size?: number | string;
}

const createIcon = (paths: React.ReactNode) => {
  const IconComponent = ({ size = 20, className = '', ...props }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {paths}
    </svg>
  );
  return IconComponent;
};

// --- Auto-generated Icon Components ---
export const AlertCircle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const AlertOctagon = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const AlertTriangle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ArrowDownRight = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ArrowRight = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ArrowUpDown = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ArrowUpRight = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const BarChart3 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Barcode = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const BarcodeIcon = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Bolt = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Boxes = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Building = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Building2 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Calendar = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Camera = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Check = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const CheckCircle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const CheckCircle2 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const CheckSquare = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ChevronDown = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Clock = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const DollarSign = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Download = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Edit = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ExternalLink = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Eye = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const EyeOff = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const FileText = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Filter = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Globe = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Grid3X3 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Hammer = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const KeyRound = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Keyboard = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Layers = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const LayoutGrid = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Lock = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const LogIn = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const LogOut = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Mail = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const MapPin = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const MessageCircle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Minus = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const MinusCircle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const MoreHorizontal = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Package = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const PackageCheck = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Phone = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const PieChart = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Plus = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const PlusCircle = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Printer = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const QrCode = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Radio = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const RefreshCw = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Save = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Scan = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Search = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Shield = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const ShieldCheck = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const SlidersHorizontal = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Smartphone = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Sparkles = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Square = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Star = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Tag = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Trash2 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const TrendingUp = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Truck = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const User = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const UserCheck = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Volume2 = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const VolumeX = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Wrench = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const X = createIcon(
  <path d="M12 2v20M2 12h20" />
);

export const Zap = createIcon(
  <path d="M12 2v20M2 12h20" />
);

