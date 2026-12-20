import { FriendActions } from './house'
import { Scape, Toy } from './toy-view'
import { Bar } from './ui'
import { Stage } from './actor'
import { useState } from 'react'
import { detail } from './game'
import { Send, Copy } from 'lucide-react'
import { Character, Icon, Link, Button, Sheet, Row, Field, Quest, quests, useApp, Motes } from './ui'

function Person({ v }) {
  const { u, open, send, notify, classic } = useApp()
  return (
    <div className="item">
      <button className="line" onClick={() => open('person', { v })}>
        <Character player={v} portrait />
        <div>
          <strong>{v.name}</strong>
          <small>
            {classic
              ? v.status === 'Hidden'
                ? v.title
                : v.status
              : [v.pal.name, v.status !== 'Hidden' && v.status].filter(Boolean).join(' · ')}
          </small>
        </div>
      </button>
      {u.demo ? (
        <Link onClick={() => open('person', { v })}>View</Link>
      ) : (
        <Button
          small
          onClick={() => send('train', { uid: v.id }, () => notify('Training invitation sent'))}
        >
          <Icon id="art/dumbbell" size={22} />
          Go train
        </Button>
      )}
    </div>
  )
}
export function Clan() {
  const { u, send, open, classic, modal } = useApp(),
    c = u.clan
  const [message, setMessage] = useState('')
  const isOwner = c?.owner === u.id
  return (
    <div className="wrap page">
      <div className="two clan">
        <section className="stack">
          {classic ? (
            <div className="lodge">
              <Motes />
              {c?.total >= 5 && (
                <div className="keeper">
                  <Icon id={c.wins ? 'owl' : 'fox'} size={62} />
                </div>
              )}
              {c?.total >= 25 && (
                <div className="spirit">
                  <Icon id="wisp" size={53} />
                </div>
              )}
            </div>
          ) : (
            <Scape
              className="tryOn"
              gear={u.pal.gear}
              trophies={u.medals?.filter((m) => m.earned).length}
            >
              <Toy pal={u.pal} paused={!!modal} />
            </Scape>
          )}
          {!classic && (
            <button className="actBar" onClick={() => open('house', { mode: 'Together' })}>
              <img src={'/pals/' + (u.home || 'den') + '.webp'} alt="" />
              Group photo<small>My room</small>
            </button>
          )}
          <div className="spread">
            <h2>{c?.name || (classic ? 'Clan hall' : 'Your club')}</h2>
            {isOwner && !u.demo && (
              <button aria-label={classic ? 'Manage clan' : 'Manage club'} onClick={() => open('join')}>
                <Icon id="art/pencil" size={22} />
              </button>
            )}
          </div>
          {c ? (
            <>
              {classic ? (
                <>
                  <Quest q={quests(u)[1]} />
                  <p>
                    Hall level {1 + Math.floor(c.total / 5)} · {c.total} contributions · {c.wins}{' '}
                    victories
                  </p>
                </>
              ) : (
                <>
                  <div className="spread">
                    <h3>Weekly team goal</h3>
                    <b>{c.current} / 10</b>
                  </div>
                  <Bar val={c.current} max={10} />
                  <p>
                    Every member can add one day to the total each day. Reach ten together for 50 coins
                    per contributor.
                  </p>
                  <small>
                    {c.total} active days together · {c.wins} weeks won
                  </small>
                </>
              )}
              {u.demo ? (
                <Button onClick={() => open('auth')}>
                  Create an account to join a {classic ? 'clan' : 'club'}
                </Button>
              ) : isOwner ? (
                <Row onClick={() => open('join')}>
                  <Copy size={18} />
                  Invite members
                </Row>
              ) : (
                <Row onClick={() => open('join')}>Membership</Row>
              )}
            </>
          ) : (
            <>
              <p>
                {classic
                  ? 'Build a lodge with friends. Each training day brings the clan one step closer to defeating the Stonewarden.'
                  : 'Invite friends to a private club. Combine ten training days in a week, share routines and celebrate together.'}
              </p>
              <Button onClick={() => open('join')}>Create or join a {classic ? 'clan' : 'club'}</Button>
            </>
          )}
        </section>
        <section className="stack">
          <div className="spread">
            <h2>{c ? 'Members' : 'Friends'}</h2>
            <Link onClick={() => open('friends')}>
              <Icon id="art/shield" size={22} />
              {c ? 'Friends' : 'Add friend'}
            </Link>
          </div>
          <div>
            {u.contacts
              .filter((v) => !c || u.demo || c.members.includes(v.id))
              .map((v) => (
                <Person key={v.id} v={v} />
              ))}
            {c && !u.demo && (
              <div className="item">
                <Character player={u} portrait />
                <div>
                  <strong>{u.name} · You</strong>
                  <small>{isOwner ? 'Founder' : classic ? u.title : u.pal.name}</small>
                </div>
              </div>
            )}
          </div>
          {c && !u.demo && (
            <>
              <h3>{classic ? 'Clan' : 'Club'} chat</h3>
              <form
                className="line"
                onSubmit={(e) => {
                  e.preventDefault()
                  send('chat', { text: message }, () => setMessage(''))
                }}
              >
                <input
                  aria-label="Message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={classic ? 'Write to the clan' : 'Write to the club'}
                  required
                  maxLength={500}
                />
                <Button type="submit" aria-label="Send">
                  <Send size={18} />
                </Button>
              </form>
              {c.messages.map((m, i) => (
                <div className="message" key={i}>
                  <b>{m.name}</b> · <small>{new Date(m.time).toLocaleString()}</small>
                  <p>{m.text}</p>
                  {m.items && (
                    <Link onClick={() => open('log', { items: m.items })}>Try this routine</Link>
                  )}
                </div>
              ))}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
export function Social() {
  const { modal, u, open, send, close, notify, classic } = useApp(),
    c = u.clan
  const [name, setName] = useState(c?.name || ''),
    [code, setCode] = useState(''),
    [handle, setHandle] = useState('')
  const v = modal.v,
    club = classic ? 'clan' : 'club'
  if (v)
    return (
      <Sheet title={v.name}>
        {classic ? (
          <>
            <div className="showcase">
              <Stage player={v} />
            </div>
            <h3>
              {v.title} · Level {v.level}
            </h3>
            <p>{v.titles.join(' · ')}</p>
          </>
        ) : (
          <>
            <Scape gear={v.pal.gear} trophies={v.medals?.length} className="tryOn">
              <Toy pal={v.pal} />
            </Scape>
            <h3>
              {v.pal.name} · Level {v.level}
            </h3>
            <FriendActions v={v} />
            {!v.shared.length && <p>No workouts shared yet.</p>}
          </>
        )}
        {v.shared.map((w) => (
          <div key={w.id}>
            <b>
              {w.name} · {w.date}
            </b>
            {w.items.map((a, i) => (
              <p key={i}>
                {a.name} · {detail(a)}
              </p>
            ))}
          </div>
        ))}
        {!u.demo &&
          (u.friends.includes(v.id) ? (
            <>
              {c?.owner === u.id && !c.members.includes(v.id) && (
                <Button onClick={() => send('invite', { uid: v.id })}>Invite to {club}</Button>
              )}
              <Button plain onClick={() => send('removeFriend', { uid: v.id })}>
                Remove friend
              </Button>
            </>
          ) : (
            <Button onClick={() => send('request', { handle: v.handle })}>Add friend</Button>
          ))}
      </Sheet>
    )
  if (modal.type === 'join')
    return (
      <Sheet title={c ? 'Membership' : classic ? 'Clan hall' : 'Your club'}>
        {c ? (
          <>
            {c.owner === u.id && (
              <>
                <p>Private invitation code</p>
                <Button
                  plain
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(c.code)
                      close()
                      notify('Invite code copied')
                    } catch {}
                  }}
                >
                  <Copy size={18} />
                  {c.code}
                </Button>
                <Row onClick={() => open('friends')}>Invite friends</Row>
                <Field label={classic ? 'Clan name' : 'Club name'} value={name} set={setName} />
                <Button onClick={() => send('rename', { name })}>Rename</Button>
              </>
            )}
            <Button
              plain
              onClick={() => {
                if (confirm('Leave the ' + club + ' and remove your contributions?')) send('leave')
              }}
            >
              Leave {club}
            </Button>
          </>
        ) : (
          <>
            <Field label="Invitation code" value={code} set={setCode} />
            <Button onClick={() => send('join', { code })}>Join {club}</Button>
            <hr />
            <Field label={'New ' + club + ' name'} value={name} set={setName} />
            <Button plain onClick={() => send('createClan', { name })}>
              Create {club}
            </Button>
          </>
        )}
      </Sheet>
    )
  if (modal.type === 'friends')
    return (
      <Sheet title="Friends">
        {u.demo ? (
          <Button onClick={() => open('auth')}>Create account or sign in</Button>
        ) : (
          <>
            <Field label="Username" value={handle} set={setHandle} placeholder="Find a friend" />
            <Button
              onClick={() =>
                send('request', { handle }, () => {
                  close()
                  notify('Friend request sent')
                })
              }
            >
              Send friend request
            </Button>
            {u.contacts
              .filter((v) => u.friends.includes(v.id))
              .map((v) => (
                <Person key={v.id} v={v} />
              ))}
          </>
        )}
      </Sheet>
    )
  return (
    <Sheet title="Notifications">
      {u.demo && <Row onClick={() => open('auth')}>Create your own character</Row>}
      {!u.inbox.length && <p>No pending invitations.</p>}
      {u.inbox.map((n) => (
        <div key={n.id} className="stack message">
          <p>
            {n.name}{' '}
            {
              {
                invite: 'invited you to ' + n.text,
                train: 'wants to train together.',
                friend: 'sent a friend request.',
                accepted: 'accepted your friend request.',
                challenge:
                  'invited you to a seven-day duo. Train on three days each to earn a trophy. Only counts are shared.',
                paired: 'joined your duo challenge. Your week starts now!',
                cheer: 'sent a cheer · ' + n.text,
              }[n.type]
            }
          </p>
          <div className="line">
            {n.type === 'challenge' && (
              <Button small onClick={() => send('pair', { uid: n.from })}>
                Accept challenge
              </Button>
            )}
            {!classic && n.type === 'cheer' && u.friends.includes(n.from) && (
              <Button
                small
                onClick={() => open('house', { guest: n.from, mode: 'Together', reaction: n.move })}
              >
                Play cheer
              </Button>
            )}
            {n.type === 'friend' && (
              <Button small onClick={() => send('friend', { uid: n.from })}>
                Accept
              </Button>
            )}
            {n.type === 'invite' && !c && (
              <Button small onClick={() => send('join', { code: n.code })}>
                Join
              </Button>
            )}
            {n.type === 'train' && (
              <Button small onClick={() => open('log')}>
                Log workout
              </Button>
            )}
            <Button plain small onClick={() => send('dismiss', { id: n.id }, () => {})}>
              Dismiss
            </Button>
          </div>
        </div>
      ))}
    </Sheet>
  )
}
