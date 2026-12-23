import Head from 'next/head'
// Not 'next-sanity/studio': that wrapper calls a React 19 API and breaks the build on React 18
import { NextStudio } from 'next-sanity/studio/client-component'
import config from '../../sanity.config'

const metadata = { referrer: 'same-origin', robots: 'noindex' }

export default function StudioPage() {
  return (
    <>
      <Head>
        {Object.entries(metadata).map(([key, value]) => (
          <meta key={key} name={key} content={value} />
        ))}
      </Head>
      <NextStudio config={config} />
    </>
  )
}