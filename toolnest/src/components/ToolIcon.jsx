import * as LucideIcons from 'lucide-react';

export default function ToolIcon({ name, className = 'w-5 h-5' }) {
  const IconComp = LucideIcons[name] || LucideIcons.Wrench;
  return <IconComp className={className} />;
}
