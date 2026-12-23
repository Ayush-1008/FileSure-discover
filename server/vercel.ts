import { handleDiscover } from './discover'

const run = (req: Request) => handleDiscover(req, process.env)
export const GET = run
export const POST = run
