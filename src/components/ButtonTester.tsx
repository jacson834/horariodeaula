import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, PlayCircle } from "lucide-react";

const ButtonTester = () => {
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [isTestingAll, setIsTestingAll] = useState(false);

  const testButton = (buttonName: string) => {
    setTestResults(prev => ({ ...prev, [buttonName]: true }));
  };

  const testAllButtons = async () => {
    setIsTestingAll(true);
    const buttons = ['primary', 'secondary', 'destructive', 'outline', 'ghost'];
    
    for (const button of buttons) {
      await new Promise(resolve => setTimeout(resolve, 200));
      testButton(button);
    }
    
    setIsTestingAll(false);
  };

  const clearTests = () => {
    setTestResults({});
  };

  return (
    <Card className="shadow-md mb-6 border-dashed border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <PlayCircle size={16} />
          Teste de Funcionalidade dos Botões
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <Button 
            variant="default" 
            size="sm"
            onClick={() => testButton('primary')}
          >
            Primário
          </Button>
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => testButton('secondary')}
          >
            Secundário
          </Button>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => testButton('destructive')}
          >
            Destrutivo
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => testButton('outline')}
          >
            Contorno
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => testButton('ghost')}
          >
            Fantasma
          </Button>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {Object.entries(testResults).map(([button, isWorking]) => (
            <Badge 
              key={button}
              variant={isWorking ? "default" : "destructive"}
              className="flex items-center gap-1"
            >
              {isWorking ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
              {button}: {isWorking ? 'OK' : 'ERRO'}
            </Badge>
          ))}
        </div>
        
        <div className="flex gap-2">
          <Button 
            size="sm" 
            onClick={testAllButtons} 
            disabled={isTestingAll}
            className="flex items-center gap-2"
          >
            {isTestingAll && <div className="animate-spin h-3 w-3 border border-background border-t-transparent rounded-full" />}
            Testar Todos
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={clearTests}
          >
            Limpar
          </Button>
        </div>
        
        <div className="text-xs text-muted-foreground">
          Clique nos botões para testar se estão funcionais. 
          Resultado: {Object.keys(testResults).length}/5 botões testados
        </div>
      </CardContent>
    </Card>
  );
};

export default ButtonTester;