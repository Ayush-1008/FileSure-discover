import { CircleCheck, Download } from 'lucide-react'
import { installSteps, promptInstall, useInstall } from '../pwa/install'
import { guideState, recent, saved, compare } from '../state/library'
import { settings, updateSettings, useMedia, type Settings } from '../state/settings'
import { setUi, toast, useUi } from '../state/ui'
import { Dialog } from './Dialog'

function Choice<K extends keyof Settings>({ name, title, hint, options }: { name: K; title: string; hint?: string; options: [Settings[K], string][] }) {
  const value = settings.use()[name]
  return (
    <fieldset className="mb-6">
      <legend className="font-semibold mb-2">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label key={v} className="toggle cursor-pointer has-focus-visible:outline-3 outline-(--link)" data-on={value === v} style={{ minHeight: 44 }}>
            <input type="radio" name={name} className="accent-[#27408b] w-4 h-4" checked={value === v} onChange={() => updateSettings({ [name]: v } as Partial<Settings>)} />{l}
          </label>
        ))}
      </div>
      {hint && <p className="text-sm text-ink2 mt-2">{hint}</p>}
    </fieldset>
  )
}

export function Preferences() {
  const { panel } = useUi()
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  return (
    <Dialog open={panel === 'settings'} onClose={() => setUi({ panel: null })} title="Settings">
      <Choice name="theme" title="Theme" options={[['light', 'Light'], ['dark', 'Dark'], ['system', 'Match device']]} />
      <Choice name="motion" title="Motion" options={[['full', 'Full'], ['reduced', 'Reduced'], ['off', 'Off']]} hint={reduce ? 'Your device asks for reduced motion, so Full behaves like Reduced.' : 'Reduced stops the moving background. Off also removes transitions.'} />
      <Choice name="scene" title="3D picture on the home page" options={[['auto', 'Automatic'], ['on', 'Always'], ['off', 'Never']]} hint="Automatic uses 3D only on devices that can draw it smoothly. It needs full motion." />
      <h3 className="text-base">Your data</h3>
      <p className="text-ink2 mt-1 mb-3">Saved companies, recent searches and settings stay in this browser. Nothing is sent to a server unless you use Discover AI with generative AI switched on.</p>
      <button className="btn btn-quiet" onClick={() => { saved.set([]); recent.set([]); compare.set([]); guideState.set({ hintDismissed: false, done: false }); toast('Saved companies, history and comparison cleared') }}>Clear my data</button>
      <h3 className="text-base mt-6">About the companies</h3>
      <p className="text-ink2 mt-1">All 600 are made up. FileSure supplied the list for an internship assessment, and this app is a submission for it, not an official FileSure product. Don't use it to check a real company.</p>
    </Dialog>
  )
}

export function InstallPanel() {
  const { panel } = useUi()
  const { canPrompt, installed } = useInstall()
  const { where, steps } = installSteps()
  return (
    <Dialog open={panel === 'install'} onClose={() => setUi({ panel: null })} title="Install the app">
      {installed ? (
        <p className="flex gap-2 items-center"><CircleCheck size={20} aria-hidden style={{ color: 'var(--ok)' }} /> This app is installed on your device.</p>
      ) : (
        <>
          <p>Open FileSure Discover from your home screen or desktop, and search without a connection. It is the same page, with no app store.</p>
          {canPrompt ? (
            <button className="btn btn-primary mt-5" onClick={async () => { if ((await promptInstall()) === 'dismissed') toast('Not installed. You can install it any time.') }}><Download size={18} aria-hidden /> Install</button>
          ) : (
            <>
              <p className="font-semibold mt-5">On {where}</p>
              <ol className="mt-2 grid gap-2 list-decimal pl-5">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </>
          )}
        </>
      )}
    </Dialog>
  )
}
