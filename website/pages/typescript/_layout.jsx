import { Outlet } from '@abw/badger-website'

export const metadata = {
  prevNext: false,
}

const TypescriptLayout = () =>
  <>
    <h1>Typescript</h1>
    <Outlet/>
  </>

export default TypescriptLayout
