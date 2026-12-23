import { handleDiscover } from './discover'

export default (req: Request) => handleDiscover(req, process.env)
export const config = { path: '/api/discover' }
