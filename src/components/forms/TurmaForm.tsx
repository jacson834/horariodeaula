import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, School } from "lucide-react";
import { Turma, Professor } from "@/types";

interface TurmaFormProps {
  turmas: Turma[];
  professores: Professor[];
  onAddTurma: (turma: Omit<Turma, 'id'>) => void;
  onRemoveTurma: (id: string) => void;
}

const TurmaForm = ({ turmas, professores, onAddTurma, onRemoveTurma }: TurmaFormProps) => {
  const [nome, setNome] = useState("");
  const [turno, setTurno] = useState<Turma['turno'] | ''>('');
  const [aulasPorDia, setAulasPorDia] = useState(5);
  const [materiaInput, setMateriaInput] = useState('');
  const [horasInput, setHorasInput] = useState(2);
  const [cargaHoraria, setCargaHoraria] = useState<Record<string, number>>({});

  // Obter todas as matérias únicas dos professores
  const materiasDisponiveis = Array.from(
    new Set(professores.flatMap(p => p.materias))
  );

  const adicionarCargaHoraria = () => {
    if (materiaInput && horasInput > 0) {
      setCargaHoraria({
        ...cargaHoraria,
        [materiaInput]: horasInput
      });
      setMateriaInput('');
      setHorasInput(2);
    }
  };

  const removerCargaHoraria = (materia: string) => {
    const novaCarga = { ...cargaHoraria };
    delete novaCarga[materia];
    setCargaHoraria(novaCarga);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome && turno) {
      onAddTurma({
        nome,
        turno,
        aulasPorDia,
        cargaHoraria
      });
      
      // Limpar formulário
      setNome('');
      setTurno('');
      setAulasPorDia(5);
      setCargaHoraria({});
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader className="bg-gradient-to-r from-accent/5 to-accent/10">
          <CardTitle className="flex items-center gap-2">
            <School size={20} />
            Cadastrar Turma
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="nomeTurma">Nome da Turma</Label>
              <Input
                id="nomeTurma"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: 6ºA, 8ºB, 1º Ano"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Turno</Label>
              <Select value={turno} onValueChange={(value: Turma['turno']) => setTurno(value)}>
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

            <div>
              <Label htmlFor="aulasPorDia">Aulas por Dia</Label>
              <Input
                id="aulasPorDia"
                type="number"
                min="1"
                max="10"
                value={aulasPorDia}
                onChange={(e) => setAulasPorDia(Number(e.target.value))}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Carga Horária por Disciplina (opcional)</Label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                <Select value={materiaInput} onValueChange={setMateriaInput}>
                  <SelectTrigger>
                    <SelectValue placeholder="Matéria" />
                  </SelectTrigger>
                  <SelectContent>
                    {materiasDisponiveis.map((materia) => (
                      <SelectItem key={materia} value={materia}>
                        {materia}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={horasInput}
                  onChange={(e) => setHorasInput(Number(e.target.value))}
                  placeholder="Horas/semana"
                />
                <Button type="button" onClick={adicionarCargaHoraria} size="sm">
                  Adicionar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {Object.entries(cargaHoraria).map(([materia, horas]) => (
                  <Badge key={materia} variant="outline" className="flex items-center gap-2">
                    {materia}: {horas}h/sem
                    <X size={14} className="cursor-pointer" onClick={() => removerCargaHoraria(materia)} />
                  </Badge>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full">
              Cadastrar Turma
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Turmas Cadastradas ({turmas.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {turmas.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma turma cadastrada ainda.
            </p>
          ) : (
            <div className="grid gap-3">
              {turmas.map((turma) => (
                <div key={turma.id} className="flex justify-between items-start p-4 bg-muted/50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-lg">{turma.nome}</h4>
                    <p className="text-sm text-muted-foreground capitalize">
                      Turno: {turma.turno} • {turma.aulasPorDia} aulas/dia
                    </p>
                    {Object.keys(turma.cargaHoraria).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {Object.entries(turma.cargaHoraria).map(([materia, horas]) => (
                          <Badge key={materia} variant="secondary" className="text-xs">
                            {materia}: {horas}h
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onRemoveTurma(turma.id)}
                  >
                    <X size={16} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TurmaForm;