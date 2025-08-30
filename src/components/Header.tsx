import { GraduationCap } from "lucide-react";

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center gap-3">
          <GraduationCap size={32} />
          <div>
            <h1 className="text-2xl font-bold">Sistema de Grade Escolar</h1>
            <p className="text-primary-foreground/80 text-sm">
              Geração automática de horários e organização acadêmica
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;