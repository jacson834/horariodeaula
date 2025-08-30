export interface Professor {
  id: string;
  nome: string;
  materias: string[];
  turnos: ('matutino' | 'vespertino' | 'noturno')[];
  restricoesDias: number[]; // 0-6 (domingo-sábado)
}

export interface Turma {
  id: string;
  nome: string;
  turno: 'matutino' | 'vespertino' | 'noturno';
  aulasPorDia: number;
  cargaHoraria: Record<string, number>; // materia -> horas semanais
}

export interface HorarioConfig {
  id: string;
  turno: 'matutino' | 'vespertino' | 'noturno';
  inicioAulas: string;
  fimAulas: string;
  duracaoAula: number; // em minutos
  intervalo: {
    inicio: string;
    duracao: number;
  };
}

export interface AulaGrade {
  dia: number; // 0-6 (domingo-sábado)
  horario: string;
  professor: Professor;
  turma: Turma;
  materia: string;
  sala?: string;
}

export interface Grade {
  id: string;
  nome: string;
  turmas: Turma[];
  aulas: AulaGrade[];
  dataGeracao: string;
}