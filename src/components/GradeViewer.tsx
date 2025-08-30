import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Users, MapPin, Download } from "lucide-react";
import { Grade, AulaGrade } from "@/types";

interface GradeViewerProps {
  grades: Grade[];
  onExportGrade: (grade: Grade, format: 'excel' | 'pdf') => void;
}

const GradeViewer = ({ grades, onExportGrade }: GradeViewerProps) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  type ViewType = 'turma' | 'professor' | 'sala';
  const [viewType, setViewType] = useState<ViewType>('turma');

  const diasSemana = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
  
  const gradeAtual = grades.find(g => g.id === selectedGrade);

  const getColorForSubject = (materia: string) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800', 
      'bg-yellow-100 text-yellow-800',
      'bg-purple-100 text-purple-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800',
      'bg-red-100 text-red-800',
      'bg-orange-100 text-orange-800'
    ];
    
    const index = materia.length % colors.length;
    return colors[index];
  };

  const getUniqueHorarios = (aulas: AulaGrade[]) => {
    return Array.from(new Set(aulas.map(a => a.horario))).sort();
  };

  const renderGradeTurma = (grade: Grade) => {
    const turmas = grade.turmas;
    
    return (
      <div className="space-y-6">
        {turmas.map(turma => {
          const aulasTurma = grade.aulas.filter(a => a.turma.id === turma.id);
          const horarios = getUniqueHorarios(aulasTurma);
          
          return (
            <Card key={turma.id} className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar size={20} />
                  {turma.nome} - {turma.turno.charAt(0).toUpperCase() + turma.turno.slice(1)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="border border-border p-2 bg-muted font-medium">Horário</th>
                        {diasSemana.map(dia => (
                          <th key={dia} className="border border-border p-2 bg-muted font-medium">
                            {dia}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {horarios.map(horario => (
                        <tr key={horario}>
                          <td className="border border-border p-2 font-medium bg-muted/50">
                            {horario}
                          </td>
                          {[1, 2, 3, 4, 5].map(dia => {
                            const aula = aulasTurma.find(a => a.dia === dia && a.horario === horario);
                            return (
                              <td key={dia} className="border border-border p-2 h-16">
                                {aula ? (
                                  <div className={`p-2 rounded text-sm ${getColorForSubject(aula.materia)}`}>
                                    <div className="font-medium">{aula.materia}</div>
                                    <div className="text-xs">{aula.professor.nome}</div>
                                    {aula.sala && <div className="text-xs">{aula.sala}</div>}
                                  </div>
                                ) : (
                                  <div className="text-center text-muted-foreground text-xs">-</div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderGradeProfessor = (grade: Grade) => {
    // Lógica mais eficiente para obter professores únicos
    const professoresMap = new Map();
    grade.aulas.forEach(aula => {
      if (!professoresMap.has(aula.professor.id)) {
        professoresMap.set(aula.professor.id, aula.professor);
      }
    });
    const professores = Array.from(professoresMap.values());

    return (
      <div className="space-y-6">
        {professores.map(professor => {
          if (!professor) return null;
          const aulasProfessor = grade.aulas.filter(a => a.professor.id === professor.id);
          const horarios = getUniqueHorarios(aulasProfessor);
          
          return (
            <Card key={professor.id} className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users size={20} />
                  {professor.nome}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="border border-border p-2 bg-muted font-medium">Horário</th>
                        {diasSemana.map(dia => (
                          <th key={dia} className="border border-border p-2 bg-muted font-medium">
                            {dia}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {horarios.map(horario => (
                        <tr key={horario}>
                          <td className="border border-border p-2 font-medium bg-muted/50">
                            {horario}
                          </td>
                          {[1, 2, 3, 4, 5].map(dia => {
                            const aula = aulasProfessor.find(a => a.dia === dia && a.horario === horario);
                            return (
                              <td key={dia} className="border border-border p-2 h-16">
                                {aula ? (
                                  <div className={`p-2 rounded text-sm ${getColorForSubject(aula.materia)}`}>
                                    <div className="font-medium">{aula.turma.nome}</div>
                                    <div className="text-xs">{aula.materia}</div>
                                    {aula.sala && <div className="text-xs">{aula.sala}</div>}
                                  </div>
                                ) : (
                                  <div className="text-center text-muted-foreground text-xs">-</div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderGradeSala = (grade: Grade) => {
    const salas = Array.from(new Set(grade.aulas.map(a => a.sala).filter(Boolean)));
    
    return (
      <div className="space-y-6">
        {salas.map(sala => {
          if (!sala) return null;
          const aulasSala = grade.aulas.filter(a => a.sala === sala);
          const horarios = getUniqueHorarios(aulasSala);
          
          return (
            <Card key={sala} className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin size={20} />
                  {sala}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="border border-border p-2 bg-muted font-medium">Horário</th>
                        {diasSemana.map(dia => (
                          <th key={dia} className="border border-border p-2 bg-muted font-medium">
                            {dia}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {horarios.map(horario => (
                        <tr key={horario}>
                          <td className="border border-border p-2 font-medium bg-muted/50">
                            {horario}
                          </td>
                          {[1, 2, 3, 4, 5].map(dia => {
                            const aula = aulasSala.find(a => a.dia === dia && a.horario === horario);
                            return (
                              <td key={dia} className="border border-border p-2 h-16">
                                {aula ? (
                                  <div className={`p-2 rounded text-sm ${getColorForSubject(aula.materia)}`}>
                                    <div className="font-medium">{aula.turma.nome}</div>
                                    <div className="text-xs">{aula.professor.nome}</div>
                                    <div className="text-xs">{aula.materia}</div>
                                  </div>
                                ) : (
                                  <div className="text-center text-muted-foreground text-xs">-</div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  if (grades.length === 0) {
    return (
      <Card className="shadow-md">
        <CardContent className="text-center py-12">
          <Calendar size={48} className="mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">Nenhuma grade gerada ainda</h3>
          <p className="text-muted-foreground">
            Vá para a aba "Grades" e gere sua primeira grade de horários
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Visualização de Grades</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma grade para visualizar" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map(grade => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.nome} - {new Date(grade.dataGeracao).toLocaleDateString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {gradeAtual && (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => onExportGrade(gradeAtual, 'excel')}
                  className="flex items-center gap-2"
                >
                  <Download size={16} />
                  Excel
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => onExportGrade(gradeAtual, 'pdf')}
                  className="flex items-center gap-2"
                >
                  <Download size={16} />
                  PDF
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {gradeAtual && (
        <Card className="shadow-md">
          <CardContent className="pt-6">
            <Tabs value={viewType} onValueChange={(value) => setViewType(value as ViewType)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="turma" className="flex items-center gap-2">
                  <Calendar size={16} />
                  Por Turma
                </TabsTrigger>
                <TabsTrigger value="professor" className="flex items-center gap-2">
                  <Users size={16} />
                  Por Professor
                </TabsTrigger>
                <TabsTrigger value="sala" className="flex items-center gap-2">
                  <MapPin size={16} />
                  Por Sala
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="turma" className="mt-6">
                {renderGradeTurma(gradeAtual)}
              </TabsContent>
              
              <TabsContent value="professor" className="mt-6">
                {renderGradeProfessor(gradeAtual)}
              </TabsContent>
              
              <TabsContent value="sala" className="mt-6">
                {renderGradeSala(gradeAtual)}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GradeViewer;