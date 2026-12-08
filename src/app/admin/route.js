import { serveTemplate } from '../../lib/renderTemplate';

export async function GET() {
  return serveTemplate('admin.html', { isAdmin: true });
}
