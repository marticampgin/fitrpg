import { Stage } from './actor'
import { useState } from 'react'
import { detail } from './game'
import { Send, Copy } from 'lucide-react'
import { Character, Icon, Link, Button, Sheet, Row, Field, Quest, quests, useApp, Motes } from './ui'

function Person({ v }) {
  const { u, open, send, notify } = useApp()
  return (
    <div className="item">
      <button className="line" onClick={() => open('person', { v })}>
        <Character player={v} portrait />
        <div>
          <strong>{v.name}</strong>
          <small>{v.status === 'Hidden' ? v.title : v.status}</small>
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
  const { u, send, open } = useApp(),
    c = u.clan
  const [message, setMessage] = useState('')
  const isOwner = c?.owner === u.id
  return (
    <div className="wrap page">
      <div className="two clan">
        <section className="stack">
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
          <div className="spread">
            <h2>{c?.name || 'Clan hall'}</h2>
            {isOwner && !u.demo && (
              <button aria-label="Manage clan" onClick={() => open('join')}>
                <Icon id="art/pencil" size={22} />
              </button>
            )}
          </div>
          {c ? (
            <>
              <Quest q={quests(u)[1]} />
              <p>
                Hall level {1 + Math.floor(c.total / 5)} · {c.total} contributions · {c.wins} victories
              </p>
              {u.demo ? (
                <Button onClick={() => open('auth')}>Create an account to join a clan</Button>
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
                Build a lodge with friends. Each training day brings the clan one step closer to
                defeating the Stonewarden.
              </p>
              <Button onClick={() => open('join')}>Create or join a clan</Button>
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
                  <small>{isOwner ? 'Founder' : u.title}</small>
                </div>
              </div>
            )}
          </div>
          {c && !u.demo && (
            <>
              <h3>Clan chat</h3>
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
                  placeholder="Write to the clan"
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
  const { modal, u, open, send, close, notify } = useApp(),
    c = u.clan
  const [name, setName] = useState(c?.name || ''),
    [code, setCode] = useState(''),
    [handle, setHandle] = useState('')
  const v = modal.v
  if (v)
    return (
      <Sheet title={v.name}>
        <div className="showcase">
          <Stage player={v} />
        </div>
        <h3>
          {v.title} · Level {v.level}
        </h3>
        <p>{v.titles.join(' · ')}</p>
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
                <Button onClick={() => send('invite', { uid: v.id })}>Invite to clan</Button>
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
      <Sheet title={c ? 'Membership' : 'Clan hall'}>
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
                <Field label="Clan name" value={name} set={setName} />
                <Button onClick={() => send('rename', { name })}>Rename</Button>
              </>
            )}
            <Button
              plain
              onClick={() => {
                if (confirm('Leave the clan and remove your contributions?')) send('leave')
              }}
            >
              Leave clan
            </Button>
          </>
        ) : (
          <>
            <Field label="Invitation code" value={code} set={setCode} />
            <Button onClick={() => send('join', { code })}>Join clan</Button>
            <hr />
            <Field label="New clan name" value={name} set={setName} />
            <Button plain onClick={() => send('createClan', { name })}>
              Create clan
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
              }[n.type]
            }
          </p>
          <div className="line">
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
