import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Users, School, Clock, Calendar, FileSpreadsheet, Settings } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const tabs: Tab[] = [
  { id: 'professores', label: 'Professores', icon: <Users size={18} /> },
  { id: 'turmas', label: 'Turmas', icon: <School size={18} /> },
  { id: 'horarios', label: 'Horários', icon: <Clock size={18} /> },
  { id: 'grades', label: 'Grades', icon: <Calendar size={18} /> },
  { id: 'exportar', label: 'Exportar', icon: <FileSpreadsheet size={18} /> },
];

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <nav className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-6">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "ghost"}
              className={cn(
                "flex items-center gap-2 px-4 py-3 min-w-fit whitespace-nowrap",
                "transition-all duration-300",
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default TabNavigation;