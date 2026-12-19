declare module '@/inline/*' with { type: 'text' } {
  const source: string;
  export default source;
}
