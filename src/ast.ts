// Árvore do programa (AST). É a mesma para os três idiomas: palavras-chave,
// tipos e eventos ficam guardados pelo id canônico (Luau/inglês).

import type { Comment } from "./lexer.js";

interface Base { from: number; to: number }

// ---------------- Tipos ----------------
export type TypeNode =
  | (Base & { kind: "TName"; name: string; builtin: boolean; generics?: TypeNode[] })
  | (Base & { kind: "TOptional"; inner: TypeNode })
  | (Base & { kind: "TArray"; item: TypeNode })
  | (Base & { kind: "TTable"; props: { name: string; type: TypeNode }[]; indexer?: { key: TypeNode; value: TypeNode } })
  | (Base & { kind: "TFunction"; params: TypeNode[]; ret: TypeNode })
  | (Base & { kind: "TUnion"; types: TypeNode[] })
  | (Base & { kind: "TString"; value: string })
  | (Base & { kind: "TParen"; inner: TypeNode });

export interface Param { name: string; type?: TypeNode; from: number; to: number }

// ---------------- Expressões ----------------
export type Expr =
  | (Base & { kind: "Nil" })
  | (Base & { kind: "Bool"; value: boolean })
  | (Base & { kind: "Number"; value: number; raw: string })
  | (Base & { kind: "String"; value: string; raw: string })
  | (Base & { kind: "Interp"; parts: (string | Expr)[] })
  | (Base & { kind: "Vararg" })
  | NameExpr
  | (Base & { kind: "Index"; obj: Expr; key: Expr })
  | MemberExpr
  | CallExpr
  | (Base & { kind: "Method"; obj: Expr; name: string; nameFrom: number; args: Expr[] })
  | FunctionExpr
  | (Base & { kind: "Table"; fields: TableField[] })
  | (Base & { kind: "Binary"; op: string; left: Expr; right: Expr })
  | (Base & { kind: "Unary"; op: string; arg: Expr })
  | (Base & { kind: "IfExpr"; cond: Expr; then: Expr; elseifs: { cond: Expr; value: Expr }[]; else: Expr })
  | (Base & { kind: "Paren"; expr: Expr })
  | (Base & { kind: "Cast"; expr: Expr; type: TypeNode });

export interface NameExpr extends Base {
  kind: "Name";
  name: string;
  /** Preenchido pelo resolvedor: id canônico de uma função/módulo pronto (ex.: "print", "math"). */
  builtin?: string;
}
export interface MemberExpr extends Base {
  kind: "Member";
  obj: Expr;
  name: string;
  nameFrom: number;
  /** Preenchido pelo resolvedor quando é membro de um módulo pronto (ex.: "math.sqrt"). */
  builtin?: string;
}
export interface CallExpr extends Base { kind: "Call"; fn: Expr; args: Expr[] }
export interface FunctionExpr extends Base {
  kind: "Function";
  params: Param[];
  vararg: boolean;
  ret?: TypeNode;
  body: Block;
  name?: string;
}

export type TableField =
  | { kind: "item"; value: Expr }
  | { kind: "named"; name: string; value: Expr }
  | { kind: "keyed"; key: Expr; value: Expr };

// ---------------- Comandos ----------------
export interface StmtMeta {
  leading?: Comment[];
  trailing?: Comment;
  /** Havia uma linha em branco antes deste comando. */
  blank?: boolean;
}

export type Stmt = (Base & StmtMeta) & (
  | { kind: "Local"; names: Param[]; values: Expr[] }
  | { kind: "LocalFunction"; name: string; nameFrom: number; func: FunctionExpr }
  | { kind: "FunctionDecl"; target: Expr; method?: string; func: FunctionExpr }
  | { kind: "Assign"; targets: Expr[]; values: Expr[] }
  | { kind: "Compound"; op: string; target: Expr; value: Expr }
  | { kind: "CallStat"; call: Expr }
  | { kind: "Do"; body: Block }
  | { kind: "While"; cond: Expr; body: Block }
  | { kind: "Repeat"; body: Block; cond: Expr }
  | { kind: "If"; clauses: { cond: Expr; body: Block }[]; else?: Block }
  | { kind: "NumericFor"; var: Param; start: Expr; end: Expr; step?: Expr; body: Block }
  | { kind: "GenericFor"; vars: Param[]; exprs: Expr[]; body: Block }
  | { kind: "Return"; values: Expr[] }
  | { kind: "Break" }
  | { kind: "Continue" }
  // Atalhos do Scratch
  | { kind: "RepeatTimes"; count: Expr; body: Block }
  | { kind: "Forever"; body: Block }
  | { kind: "WaitUntil"; cond: Expr }
  | { kind: "RepeatUntilScratch"; cond: Expr; body: Block }
  | { kind: "When"; event: string; eventWord: string; eventFrom: number; args: Expr[]; body: Block; /** quando Botao1.clicado: args[0] é o objeto */ target?: boolean }
  // Tipos
  | { kind: "TypeAlias"; exported: boolean; name: string; generics: string[]; type: TypeNode }
);

export interface Block { body: Stmt[]; endComments: Comment[] }

export interface Chunk {
  block: Block;
  lang: import("./lexicon.js").Lang;
  strict: boolean;
  /** Comentários que vêm antes de tudo (cabeçalho). */
  comments: Comment[];
}

export type StmtKind = Stmt["kind"];
