function convertToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (): void => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unexpected file reader result'));
      }
    };
    reader.onerror = (): void => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function isBase64(str: string): boolean {
  return str.startsWith('data:image/');
}

function getCssBackground(str: string): string {
  if (isBase64(str)) {
    return `url("${str}") center/cover no-repeat`;
  }
  return str;
}

export { convertToBase64, getCssBackground };
