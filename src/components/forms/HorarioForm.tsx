import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, X } from "lucide-react";
import { HorarioConfig } from "@/types";

interface HorarioFormProps {
  horarios: HorarioConfig[];
  onAddHorario: (horario: Omit<HorarioConfig, 'id'>) => void;
  onRemoveHorario: (id: string) => void;
}

const HorarioForm = ({ horarios, onAddHorario, onRemoveHorario }: HorarioFormProps) => {
  const [turno, setTurno] = useState<'matutino' | 'vespertino' | 'noturno' | ''>('');
  const [inicioAulas, setInicioAulas] = useState('07:00');
  const [fimAulas, setFimAulas] = useState('11:40');
  const [duracaoAula, setDuracaoAula] = useState(50);
  const [inicioIntervalo, setInicioIntervalo] = useState('09:30');
  const [duracaoIntervalo, setDuracaoIntervalo] = useState(20);

  const presets = {
    matutino: {
      inicio: '07:00',
      fim: '11:40',
      intervalo: '09:30'
    },
    vespertino: {
      inicio: '13:00',
      fim: '17:40',
      intervalo: '15:30'
    },
    noturno: {
      inicio: '19:00',
      fim: '22:40',
      intervalo: '21:00'
    }
  };

  const aplicarPreset = (turnoSelecionado: string) => {
    if (turnoSelecionado in presets) {
      const preset = presets[turnoSelecionado as keyof typeof presets];
      setInicioAulas(preset.inicio);
      setFimAulas(preset.fim);
      setInicioIntervalo(preset.intervalo);
    }
  };

  const handleTurnoChange = (value: string) => {
    setTurno(value as any);
    aplicarPreset(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (turno && inicioAulas && fimAulas) {
      onAddHorario({
        turno,
        inicioAulas,
        fimAulas,
        duracaoAula,
        intervalo: {
          inicio: inicioIntervalo,
          duracao: duracaoIntervalo
        }
      });
      
      // Limpar formulário
      setTurno('');
      setInicioAulas('07:00');
      setFimAulas('11:40');
      setDuracaoAula(50);
      setInicioIntervalo('09:30');
      setDuracaoIntervalo(20);
    }
  };

  const gerarHorariosAula = (config: HorarioConfig) => {
    const horarios = [];
    const inicio = new Date(`2000-01-01T${config.inicioAulas}:00`);
    const fim = new Date(`2000-01-01T${config.fimAulas}:00`);
    const intervaloInicio = new Date(`2000-01-01T${config.intervalo.inicio}:00`);
    const intervaloFim = new Date(intervaloInicio.getTime() + config.intervalo.duracao * 60000);
    
    let atual = new Date(inicio);
    let numeroAula = 1;
    
    while (atual < fim) {
      const proximaAula = new Date(atual.getTime() + config.duracaoAula * 60000);
      
      // Verificar se conflita com intervalo
      if (atual < intervaloFim && proximaAula > intervaloInicio) {
        // Pular para depois do intervalo
        atual = new Date(intervaloFim);
        continue;
      }
      
      if (proximaAula <= fim) {
        horarios.push({
          numero: numeroAula++,
          inicio: atual.toTimeString().slice(0, 5),
          fim: proximaAula.toTimeString().slice(0, 5)
        });
      }
      
      atual = proximaAula;
    }
    
    return horarios;
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader className="bg-gradient-to-r from-warning/5 to-warning/10">
          <CardTitle className="flex items-center gap-2">
            <Clock size={20} />
            Configurar Horários por Turno
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Turno</Label>
              <Select value={turno} onValueChange={handleTurnoChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione o turno" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="matutino">Matutino</SelectItem>
                  <SelectItem value="vespertino">Vespertino</SelectItem>
                  <SelectItem value="noturno">Noturno</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="inicioAulas">Início das Aulas</Label>
                <Input
                  id="inicioAulas"
                  type="time"
                  value={inicioAulas}
                  onChange={(e) => setInicioAulas(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="fimAulas">Fim das Aulas</Label>
                <Input
                  id="fimAulas"
                  type="time"
                  value={fimAulas}
                  onChange={(e) => setFimAulas(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="duracaoAula">Duração da Aula (minutos)</Label>
              <Input
                id="duracaoAula"
                type="number"
                min="30"
                max="120"
                value={duracaoAula}
                onChange={(e) => setDuracaoAula(Number(e.target.value))}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="inicioIntervalo">Início do Intervalo</Label>
                <Input
                  id="inicioIntervalo"
                  type="time"
                  value={inicioIntervalo}
                  onChange={(e) => setInicioIntervalo(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="duracaoIntervalo">Duração do Intervalo (min)</Label>
                <Input
                  id="duracaoIntervalo"
                  type="number"
                  min="10"
                  max="60"
                  value={duracaoIntervalo}
                  onChange={(e) => setDuracaoIntervalo(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              Salvar Configuração
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Horários Configurados</CardTitle>
        </CardHeader>
        <CardContent>
          {horarios.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum horário configurado ainda.
            </p>
          ) : (
            <div className="space-y-4">
              {horarios.map((config) => {
                const horariosAula = gerarHorariosAula(config);
                return (
                  <div key={config.id} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium capitalize text-lg">{config.turno}</h4>
                        <p className="text-sm text-muted-foreground">
                          {config.inicioAulas} às {config.fimAulas} • 
                          Aulas de {config.duracaoAula}min • 
                          Intervalo: {config.intervalo.inicio} ({config.intervalo.duracao}min)
                        </p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onRemoveHorario(config.id)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                      {horariosAula.map((horario) => (
                        <div key={horario.numero} className="p-2 bg-background rounded text-center text-sm">
                          <div className="font-medium">{horario.numero}ª aula</div>
                          <div className="text-muted-foreground">
                            {horario.inicio} - {horario.fim}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HorarioForm;