import { Download } from 'lucide-react'

const APK_URL = `${import.meta.env.BASE_URL}runway-cash.apk`

export default function GetApp() {
  return (
    <a
      className="getapp"
      href={APK_URL}
      download="runway-cash.apk"
      title="Download Runway Cash as an Android app (.apk)"
      aria-label="Download Runway Cash as an Android app (APK)"
    >
      <Download size={15} />
      <span>Android app</span>
    </a>
  )
}
