import { useState, useEffect } from "react";
import Header from "@/components/Header";
import TabNavigation from "@/components/TabNavigation";
import ButtonTester from "@/components/ButtonTester";
import ProfessorForm from "@/components/forms/ProfessorForm";
import TurmaForm from "@/components/forms/TurmaForm";
import HorarioForm from "@/components/forms/HorarioForm";
import GradeGenerator from "@/components/GradeGenerator";
import GradeViewer from "@/components/GradeViewer";
import DataManager from "@/components/DataManager";
import { Professor, Turma, HorarioConfig, Grade } from "@/types";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [activeTab, setActiveTab] = useState('professores');
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [horarios, setHorarios] = useState<HorarioConfig[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const { toast } = useToast();

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('sistema-grade-escolar');
      if (savedData) {
        const data = JSON.parse(savedData);
        setProfessores(data.professores || []);
        setTurmas(data.turmas || []);
        setHorarios(data.horarios || []);
        setGrades(data.grades || []);
      }
    } catch (error) {
      console.error('Erro ao carregar dados salvos:', error);
    }
  }, []);

  // Salvar automaticamente quando os dados mudarem
  useEffect(() => {
    const data = { professores, turmas, horarios, grades };
    localStorage.setItem('sistema-grade-escolar', JSON.stringify(data));
  }, [professores, turmas, horarios, grades]);

  const addProfessor = (professorData: Omit<Professor, 'id'>) => {
    const novoProfessor: Professor = {
      ...professorData,
      id: Date.now().toString()
    };
    setProfessores([...professores, novoProfessor]);
    toast({
      title: "Professor cadastrado!",
      description: `${professorData.nome} foi adicionado com sucesso.`,
    });
  };

  const removeProfessor = (id: string) => {
    setProfessores(professores.filter(p => p.id !== id));
    toast({
      title: "Professor removido",
      description: "Professor foi removido do sistema.",
    });
  };

  const addTurma = (turmaData: Omit<Turma, 'id'>) => {
    const novaTurma: Turma = {
      ...turmaData,
      id: Date.now().toString()
    };
    setTurmas([...turmas, novaTurma]);
    toast({
      title: "Turma cadastrada!",
      description: `${turmaData.nome} foi adicionada com sucesso.`,
    });
  };

  const removeTurma = (id: string) => {
    setTurmas(turmas.filter(t => t.id !== id));
    toast({
      title: "Turma removida",
      description: "Turma foi removida do sistema.",
    });
  };

  const addHorario = (horarioData: Omit<HorarioConfig, 'id'>) => {
    const novoHorario: HorarioConfig = {
      ...horarioData,
      id: Date.now().toString()
    };
    setHorarios([...horarios, novoHorario]);
    toast({
      title: "Horário configurado!",
      description: `Horário do turno ${horarioData.turno} foi configurado.`,
    });
  };

  const removeHorario = (id: string) => {
    setHorarios(horarios.filter(h => h.id !== id));
    toast({
      title: "Horário removido",
      description: "Configuração de horário foi removida.",
    });
  };

  const addGrade = (grade: Grade) => {
    setGrades([...grades, grade]);
    toast({
      title: "Grade gerada!",
      description: `Grade com ${grade.aulas.length} aulas foi criada.`,
    });
  };

  const exportGrade = (grade: Grade, format: 'excel' | 'pdf') => {
    // Simulação de exportação - em implementação real usaria bibliotecas específicas
    if (format === 'excel') {
      // Simular exportação Excel
      const csvData = grade.aulas.map(aula => 
        `${aula.turma.nome},${aula.professor.nome},${aula.materia},${aula.dia},${aula.horario},${aula.sala}`
      ).join('\n');
      
      const blob = new Blob([`Turma,Professor,Materia,Dia,Horario,Sala\n${csvData}`], { 
        type: 'text/csv' 
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grade-${grade.nome.toLowerCase().replace(/\s+/g, '-')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Grade exportada!",
        description: "Arquivo Excel baixado com sucesso.",
      });
    } else {
      toast({
        title: "Exportação PDF",
        description: "Funcionalidade de PDF será implementada em breve.",
      });
    }
  };

  const importData = (data: any) => {
    if (data.professores) setProfessores(data.professores);
    if (data.turmas) setTurmas(data.turmas);
    if (data.horarios) setHorarios(data.horarios);
    if (data.grades) setGrades(data.grades);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'professores':
        return (
          <ProfessorForm
            professores={professores}
            onAddProfessor={addProfessor}
            onRemoveProfessor={removeProfessor}
          />
        );
      case 'turmas':
        return (
          <TurmaForm
            turmas={turmas}
            professores={professores}
            onAddTurma={addTurma}
            onRemoveTurma={removeTurma}
          />
        );
      case 'horarios':
        return (
          <HorarioForm
            horarios={horarios}
            onAddHorario={addHorario}
            onRemoveHorario={removeHorario}
          />
        );
      case 'grades':
        return (
          <div className="space-y-8">
            <GradeGenerator
              professores={professores}
              turmas={turmas}
              horarios={horarios}
              onGenerateGrade={addGrade}
            />
            <GradeViewer
              grades={grades}
              onExportGrade={exportGrade}
            />
          </div>
        );
      case 'exportar':
        return (
          <DataManager
            professores={professores}
            turmas={turmas}
            horarios={horarios}
            grades={grades}
            onImportData={importData}
            onExportGrade={exportGrade}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <Header />
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="container mx-auto px-6 py-8">
        <ButtonTester />
        {renderTabContent()}
      </main>
    </div>
  );
};

export default Index;