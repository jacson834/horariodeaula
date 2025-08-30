import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Download, Upload, Save, Database, FileSpreadsheet, FileText } from "lucide-react";
import { Professor, Turma, HorarioConfig, Grade } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface DataManagerProps {
  professores: Professor[];
  turmas: Turma[];
  horarios: HorarioConfig[];
  grades: Grade[];
  onImportData: (data: any) => void;
  onExportGrade: (grade: Grade, format: 'excel' | 'pdf') => void;
}

const DataManager = ({ 
  professores, 
  turmas, 
  horarios, 
  grades, 
  onImportData, 
  onExportGrade 
}: DataManagerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const saveToLocalStorage = () => {
    try {
      const data = {
        professores,
        turmas,
        horarios,
        grades,
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('sistema-grade-escolar', JSON.stringify(data));
      
      toast({
        title: "Dados salvos com sucesso!",
        description: "Todos os dados foram salvos localmente.",
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar os dados.",
        variant: "destructive",
      });
    }
  };

  const exportBackupJSON = () => {
    try {
      const data = {
        professores,
        turmas,
        horarios,
        grades,
        timestamp: new Date().toISOString(),
        version: "1.0"
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-grade-escolar-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Backup exportado!",
        description: "Arquivo JSON baixado com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro na exportação",
        description: "Não foi possível exportar o backup.",
        variant: "destructive",
      });
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        // Validar estrutura básica
        if (data.professores && data.turmas && data.horarios) {
          onImportData(data);
          toast({
            title: "Dados importados!",
            description: "Backup restaurado com sucesso.",
          });
        } else {
          throw new Error('Formato inválido');
        }
      } catch (error) {
        toast({
          title: "Erro na importação",
          description: "Arquivo inválido ou corrompido.",
          variant: "destructive",
        });
      }
    };
    
    reader.readAsText(file);
    
    // Limpar input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const exportExcelTemplate = () => {
    try {
      // Simulação de template Excel - em implementação real usaria biblioteca como xlsx
      const csvContent = `Nome,Materias,Turnos,Restricoes\nExemplo Professor,Matemática;Física,matutino;vespertino,1;6\n`;
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'template-professores.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Template baixado!",
        description: "Use este arquivo como modelo para importação.",
      });
    } catch (error) {
      toast({
        title: "Erro no download",
        description: "Não foi possível baixar o template.",
        variant: "destructive",
      });
    }
  };

  const totalAulas = grades.reduce((sum, grade) => sum + grade.aulas.length, 0);

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader className="bg-gradient-to-r from-success/5 to-success/10">
          <CardTitle className="flex items-center gap-2">
            <Database size={20} />
            Gerenciamento de Dados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {/* Estatísticas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-primary/5 rounded-lg">
              <div className="text-xl font-bold text-primary">{professores.length}</div>
              <div className="text-xs text-muted-foreground">Professores</div>
            </div>
            <div className="text-center p-3 bg-accent/5 rounded-lg">
              <div className="text-xl font-bold text-accent">{turmas.length}</div>
              <div className="text-xs text-muted-foreground">Turmas</div>
            </div>
            <div className="text-center p-3 bg-warning/5 rounded-lg">
              <div className="text-xl font-bold text-warning">{grades.length}</div>
              <div className="text-xs text-muted-foreground">Grades</div>
            </div>
            <div className="text-center p-3 bg-success/5 rounded-lg">
              <div className="text-xl font-bold text-success">{totalAulas}</div>
              <div className="text-xs text-muted-foreground">Aulas</div>
            </div>
          </div>

          <Separator />

          {/* Salvar e Backup */}
          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Save size={16} />
              Salvar e Backup
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button onClick={saveToLocalStorage} className="flex items-center gap-2">
                <Save size={16} />
                Salvar Localmente
              </Button>
              <Button variant="outline" onClick={exportBackupJSON} className="flex items-center gap-2">
                <Download size={16} />
                Exportar Backup (JSON)
              </Button>
            </div>
          </div>

          <Separator />

          {/* Importar Dados */}
          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Upload size={16} />
              Importar Dados
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
                <Button 
                  variant="outline" 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center gap-2"
                >
                  <Upload size={16} />
                  Importar Backup (JSON)
                </Button>
              </div>
              <Button 
                variant="outline" 
                onClick={exportExcelTemplate}
                className="flex items-center gap-2"
              >
                <FileSpreadsheet size={16} />
                Baixar Template Excel
              </Button>
            </div>
          </div>

          <Separator />

          {/* Exportar Grades */}
          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <FileText size={16} />
              Exportar Grades
            </h3>
            {grades.length === 0 ? (
              <Alert>
                <AlertDescription>
                  Nenhuma grade disponível para exportação. Gere uma grade primeiro.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-2">
                {grades.map(grade => (
                  <div key={grade.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <div className="font-medium">{grade.nome}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(grade.dataGeracao).toLocaleDateString()} • {grade.aulas.length} aulas
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => onExportGrade(grade, 'excel')}
                        className="flex items-center gap-1"
                      >
                        <FileSpreadsheet size={14} />
                        Excel
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => onExportGrade(grade, 'pdf')}
                        className="flex items-center gap-1"
                      >
                        <FileText size={14} />
                        PDF
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DataManager;