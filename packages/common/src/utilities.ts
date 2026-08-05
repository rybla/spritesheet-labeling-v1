export const do_ = <A>(k: () => A): A => {
  return k();
};
