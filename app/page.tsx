import Link from 'next/link'
import { SUBJECTS } from '@/lib/subjects'

export default function Home() {
  return (
    <div className="min-h-screen bg-[linear-gradient(160deg,#f0f9ff_0%,#faf5ff_50%,#fef9c3_100%)] px-4 pb-10 pt-10 font-display">
      <div className="mx-auto max-w-130">
        <div className="mb-8 text-center">
          <div className="text-5xl">📚</div>
          <h1 className="mb-1 mt-2 text-[28px] font-black text-slate-800">Homework Helper</h1>
          <p className="text-[15px] text-slate-500">Pick a subject to practise!</p>
        </div>

        <div className="flex flex-col gap-3">
          {SUBJECTS.map((subject) =>
            subject.status === 'ready' ? (
              <Link
                key={subject.slug}
                href={`/${subject.slug}`}
                className="flex items-center gap-4 rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 shadow-card transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div
                  aria-hidden="true"
                  className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[14px] bg-violet-100 text-[26px]"
                >
                  {subject.emoji}
                </div>
                <div>
                  <div className="text-[17px] font-bold text-slate-800">{subject.title}</div>
                  <div className="text-[13px] text-slate-500">{subject.description}</div>
                </div>
              </Link>
            ) : (
              <div
                key={subject.slug}
                className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 px-5 py-4 opacity-70"
              >
                <div
                  aria-hidden="true"
                  className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[14px] bg-slate-100 text-[26px]"
                >
                  {subject.emoji}
                </div>
                <div>
                  <div className="text-[17px] font-bold text-slate-500">
                    {subject.title}{' '}
                    <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-400">
                      COMING SOON
                    </span>
                  </div>
                  <div className="text-[13px] text-slate-400">{subject.description}</div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
