import JSZip from 'jszip';
import { ProjectFile } from '../types';

export async function downloadProjectZip(projectName: string, files: ProjectFile[]): Promise<void> {
  const zip = new JSZip();
  const rootFolder = zip.folder(projectName) || zip;

  for (const file of files) {
    // Check if file is in a subfolder
    const parts = file.path.split('/');
    if (parts.length > 1) {
      let currentFolder = rootFolder;
      for (let i = 0; i < parts.length - 1; i++) {
        currentFolder = currentFolder.folder(parts[i]) || currentFolder;
      }
      currentFolder.file(parts[parts.length - 1], file.content);
    } else {
      rootFolder.file(file.path, file.content);
    }
  }

  // Generate empty instance folder placeholder as requested in structure
  rootFolder.folder('instance')?.file('.gitkeep', '');

  const blob = await zip.generateAsync({ type: 'blob' });
  const downloadUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = `${projectName}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(downloadUrl);
}

export async function downloadBothProjectsZip(
  proj1Files: ProjectFile[],
  proj2Files: ProjectFile[]
): Promise<void> {
  const zip = new JSZip();

  // Folder 1
  const folder1 = zip.folder('python-api-backend');
  if (folder1) {
    for (const file of proj1Files) {
      folder1.file(file.path, file.content);
    }
    folder1.folder('instance')?.file('.gitkeep', '');
  }

  // Folder 2
  const folder2 = zip.folder('product-api-client');
  if (folder2) {
    for (const file of proj2Files) {
      folder2.file(file.path, file.content);
    }
    folder2.folder('instance')?.file('.gitkeep', '');
  }

  // Add a root README.md
  zip.file(
    'README.md',
    `# Two Connected Python Flask Projects

This archive contains two connected Python Flask repositories ready for GitHub and Render deployment:

1. **python-api-backend/** — REST API backend with SQLite, CORS, and Gunicorn
2. **product-api-client/** — Authenticated Flask web application consuming Project 1's APIs via Fetch

Refer to the README.md inside each subfolder for exact setup and deployment steps.
`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const downloadUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = 'flask-connected-projects-suite.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(downloadUrl);
}
