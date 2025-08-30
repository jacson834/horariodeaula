import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Calendar, Users, Wand2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Professor, Turma, HorarioConfig, Grade, AulaGrade } from "@/types";

interface GradeGeneratorProps {
  professores: Professor[];
  turmas: Turma[];
  horarios: HorarioConfig[];
  onGenerateGrade: (grade: Grade) => void;
}

const GradeGenerator = ({ professores, turmas, horarios, onGenerateGrade }: GradeGeneratorProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<Grade | null>(null);

  const diasSemana = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

  // Validações antes de gerar
  const getValidationErrors = () => {
    const errors = [];
    
    if (professores.length === 0) errors.push("Nenhum professor cadastrado");
    if (turmas.length === 0) errors.push("Nenhuma turma cadastrada");
    if (horarios.length === 0) errors.push("Nenhum horário configurado");
    
    // Verificar se há professores para todos os turnos das turmas
    const turnosTurmas = turmas.map(t => t.turno);
    const turnosHorarios = horarios.map(h => h.turno);
    const turnosDescobertas = turnosTurmas.filter(turno => !turnosHorarios.includes(turno));
    
    if (turnosDescobertas.length > 0) {
      errors.push(`Horários não configurados para: ${turnosDescobertas.join(', ')}`);
    }
    
    return errors;
  };

  const gerarHorariosAula = (config: HorarioConfig) => {
    const horarios = [];
    const inicio = new Date(`2000-01-01T${config.inicioAulas}:00`);
    const fim = new Date(`2000-01-01T${config.fimAulas}:00`);
    const intervaloInicio = new Date(`2000-01-01T${config.intervalo.inicio}:00`);
    const intervaloFim = new Date(intervaloInicio.getTime() + config.intervalo.duracao * 60000);
    
    let atual = new Date(inicio);
    
    while (atual < fim) {
      const proximaAula = new Date(atual.getTime() + config.duracaoAula * 60000);
      
      // Verificar se conflita com intervalo
      if (atual < intervaloFim && proximaAula > intervaloInicio) {
        atual = new Date(intervaloFim);
        continue;
      }
      
      if (proximaAula <= fim) {
        horarios.push(atual.toTimeString().slice(0, 5));
      }
      
      atual = proximaAula;
    }
    
    return horarios;
  };

  const generateGrade = async () => {
    setIsGenerating(true);
    
    try {
      const aulas: AulaGrade[] = [];
      
      for (const turma of turmas) {
        const horarioConfig = horarios.find(h => h.turno === turma.turno);
        if (!horarioConfig) continue;
        
        const horariosDisponiveis = gerarHorariosAula(horarioConfig);
        const professoresDisponiveis = professores.filter(p => 
          p.turnos.includes(turma.turno)
        );
        
        // Obter matérias da turma (das configurações ou dos professores)
        const materias = Object.keys(turma.cargaHoraria).length > 0 
          ? Object.keys(turma.cargaHoraria)
          : Array.from(new Set(professoresDisponiveis.flatMap(p => p.materias)));
        
        // Distribuir aulas por dia da semana
        for (let dia = 1; dia <= 5; dia++) { // Segunda a Sexta
          const aulasDoDia = Math.min(turma.aulasPorDia, horariosDisponiveis.length);
          
          for (let aulaIndex = 0; aulaIndex < aulasDoDia; aulaIndex++) {
            const horario = horariosDisponiveis[aulaIndex];
            
            // Selecionar matéria (rotativo ou baseado na carga horária)
            const materia = materias[aulaIndex % materias.length];
            
            // Encontrar professor disponível para esta matéria
            const professoresMateria = professoresDisponiveis.filter(p => 
              p.materias.includes(materia) && 
              !p.restricoesDias.includes(dia) &&
              // Verificar se professor já não tem aula neste horário
              !aulas.some(a => 
                a.professor.id === p.id && 
                a.dia === dia && 
                a.horario === horario
              )
            );
            
            if (professoresMateria.length > 0) {
              const professor = professoresMateria[0]; // Pegar o primeiro disponível
              
              aulas.push({
                dia,
                horario,
                professor,
                turma,
                materia,
                sala: `Sala ${aulaIndex + 1}` // Sala automática
              });
            }
          }
        }
      }
      
      const novaGrade: Grade = {
        id: Date.now().toString(),
        nome: `Grade ${new Date().toLocaleDateString()}`,
        turmas,
        aulas,
        dataGeracao: new Date().toISOString()
      };
      
      setLastGenerated(novaGrade);
      onGenerateGrade(novaGrade);
      
    } catch (error) {
      console.error('Erro ao gerar grade:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const validationErrors = getValidationErrors();
  const canGenerate = validationErrors.length === 0;

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader className="bg-gradient-to-r from-primary/10 to-primary-glow/10">
          <CardTitle className="flex items-center gap-2">
            <Wand2 size={20} />
            Gerador Automático de Grade
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          {!canGenerate && (
            <Alert className="border-destructive/50 bg-destructive/5">
              <AlertTriangle size={16} />
              <AlertDescription>
                <div className="space-y-1">
                  <p className="font-medium">Correções necessárias antes de gerar:</p>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <Users size={24} className="mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold">{professores.length}</div>
              <div className="text-sm text-muted-foreground">Professores</div>
            </div>
            <div className="text-center p-4 bg-accent/5 rounded-lg">
              <Calendar size={24} className="mx-auto mb-2 text-accent" />
              <div className="text-2xl font-bold">{turmas.length}</div>
              <div className="text-sm text-muted-foreground">Turmas</div>
            </div>
            <div className="text-center p-4 bg-warning/5 rounded-lg">
              <Wand2 size={24} className="mx-auto mb-2 text-warning" />
              <div className="text-2xl font-bold">{horarios.length}</div>
              <div className="text-sm text-muted-foreground">Turnos Config.</div>
            </div>
          </div>
          
          <Separator />
          
          <Button 
            onClick={generateGrade}
            disabled={!canGenerate || isGenerating}
            className="w-full h-12"
            size="lg"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin mr-2 h-4 w-4 border-2 border-background border-t-transparent rounded-full" />
                Gerando Grade...
              </>
            ) : (
              <>
                <Wand2 size={18} className="mr-2" />
                Gerar Grade Automática
              </>
            )}
          </Button>
          
          {lastGenerated && (
            <Alert className="border-success/50 bg-success/5">
              <CheckCircle2 size={16} />
              <AlertDescription>
                Grade gerada com sucesso! {lastGenerated.aulas.length} aulas distribuídas.
                Visualize na aba "Grades".
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
      
      {lastGenerated && (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Prévia da Última Grade Gerada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {turmas.map(turma => (
                  <Badge key={turma.id} variant="outline">
                    {turma.nome} - {lastGenerated.aulas.filter(a => a.turma.id === turma.id).length} aulas
                  </Badge>
                ))}
              </div>
              
              <div className="text-sm text-muted-foreground">
                Total de {lastGenerated.aulas.length} aulas distribuídas automaticamente
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GradeGenerator;