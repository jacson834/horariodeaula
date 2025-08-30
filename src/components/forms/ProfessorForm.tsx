import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, X, UserPlus } from "lucide-react";
import { Professor } from "@/types";

interface ProfessorFormProps {
  professores: Professor[];
  onAddProfessor: (professor: Omit<Professor, 'id'>) => void;
  onRemoveProfessor: (id: string) => void;
}

const ProfessorForm = ({ professores, onAddProfessor, onRemoveProfessor }: ProfessorFormProps) => {
  const [nome, setNome] = useState('');
  const [materiaInput, setMateriaInput] = useState('');
  const [materias, setMaterias] = useState<string[]>([]);
  const [turnos, setTurnos] = useState<string[]>([]);
  const [restricoesDias, setRestricoesDias] = useState<number[]>([]);

  const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const turnosOpcoes = ['matutino', 'vespertino', 'noturno'];

  const adicionarMateria = () => {
    if (materiaInput.trim() && !materias.includes(materiaInput.trim())) {
      setMaterias([...materias, materiaInput.trim()]);
      setMateriaInput('');
    }
  };

  const removerMateria = (materia: string) => {
    setMaterias(materias.filter(m => m !== materia));
  };

  const handleTurnoChange = (turno: string, checked: boolean) => {
    if (checked) {
      setTurnos([...turnos, turno]);
    } else {
      setTurnos(turnos.filter(t => t !== turno));
    }
  };

  const handleRestricaoChange = (dia: number, checked: boolean) => {
    if (checked) {
      setRestricoesDias([...restricoesDias, dia]);
    } else {
      setRestricoesDias(restricoesDias.filter(d => d !== dia));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome && materias.length > 0 && turnos.length > 0) {
      onAddProfessor({
        nome,
        materias,
        turnos: turnos as ('matutino' | 'vespertino' | 'noturno')[],
        restricoesDias
      });
      
      // Limpar formulário
      setNome('');
      setMaterias([]);
      setTurnos([]);
      setRestricoesDias([]);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-primary-glow/5">
          <CardTitle className="flex items-center gap-2">
            <UserPlus size={20} />
            Cadastrar Professor
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome Completo</Label>
              <Input
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite o nome do professor"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Matérias</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={materiaInput}
                  onChange={(e) => setMateriaInput(e.target.value)}
                  placeholder="Digite uma matéria"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), adicionarMateria())}
                />
                <Button type="button" onClick={adicionarMateria} size="sm">
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {materias.map((materia) => (
                  <Badge key={materia} variant="secondary" className="flex items-center gap-1">
                    {materia}
                    <X size={14} className="cursor-pointer" onClick={() => removerMateria(materia)} />
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label>Turnos Disponíveis</Label>
              <div className="flex gap-4 mt-2">
                {turnosOpcoes.map((turno) => (
                  <div key={turno} className="flex items-center space-x-2">
                    <Checkbox
                      id={turno}
                      checked={turnos.includes(turno)}
                      onCheckedChange={(checked) => handleTurnoChange(turno, checked as boolean)}
                    />
                    <Label htmlFor={turno} className="capitalize">{turno}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Restrições de Dias (dias que NÃO está disponível)</Label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {diasSemana.map((dia, index) => (
                  <div key={dia} className="flex items-center space-x-2">
                    <Checkbox
                      id={`dia-${index}`}
                      checked={restricoesDias.includes(index)}
                      onCheckedChange={(checked) => handleRestricaoChange(index, checked as boolean)}
                    />
                    <Label htmlFor={`dia-${index}`} className="text-sm">{dia}</Label>
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full">
              Cadastrar Professor
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Professores Cadastrados ({professores.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {professores.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum professor cadastrado ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {professores.map((professor) => (
                <div key={professor.id} className="flex justify-between items-start p-3 bg-muted/50 rounded-lg">
                  <div>
                    <h4 className="font-medium">{professor.nome}</h4>
                    <p className="text-sm text-muted-foreground">
                      Matérias: {professor.materias.join(', ')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Turnos: {professor.turnos.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(', ')}
                    </p>
                    {professor.restricoesDias.length > 0 && (
                      <p className="text-sm text-destructive">
                        Restrições: {professor.restricoesDias.map(d => diasSemana[d]).join(', ')}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onRemoveProfessor(professor.id)}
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

export default ProfessorForm;