export function sitePath(path: string) {
  return import.meta.env.BASE_URL + path;
}

export function placePath(id: string) {
  return sitePath(`explorar/lugar/${id}/`);
}
