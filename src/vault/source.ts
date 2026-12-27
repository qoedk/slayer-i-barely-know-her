export type FileSource = { file: File; handle?: FileSystemFileHandle }
export function fileInput(el: HTMLInputElement) {
  const file = el.files?.[0]
  el.value = ''
  if (file) return { file }
}
