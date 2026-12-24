import report from "./benchmarks.json";

export { report };

type Project = (typeof report.projects)[number];
type Command = "check" | "lint" | "format";
type Moment = "opening" | "completion" | "error";

export interface Entry {
  tool: string;
  value: number;
  text: string;
  memory: string;
}

function milliseconds(value: number): string {
  const digits = value < 100 ? 1 : 0;

  return `${value.toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: digits })} ms`;
}

function megabytes(value: number): string {
  return `${Math.round(value / 1e6).toLocaleString("en")} MB`;
}

export function command(project: Project, name: Command): Entry[] {
  return Object.entries(project.results[name]).map(([tool, { time, memory }]) => ({
    tool,
    value: time,
    text: milliseconds(time),
    memory: megabytes(memory),
  }));
}

export function editing(project: Project, moment: Moment): Entry[] {
  return Object.entries(project.results.editor).map(([tool, results]) => ({
    tool,
    value: results[moment],
    text: milliseconds(results[moment]),
    memory: megabytes(results.memory),
  }));
}
