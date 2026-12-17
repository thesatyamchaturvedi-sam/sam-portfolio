import {content} from './db'
import Portfolio from './portfolio'
export const dynamic='force-dynamic'
export default async function Home(){return <Portfolio {...await content()}/>}
