import { expect, test } from 'vitest'
import { battle } from '../src/data/battle'
import { berths } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { campaignRules } from '../src/data/saga'
import { decode, snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { direct, fisher, orderShip, shipOrders } from '../src/sim/realm'
import { demolish, salvage } from '../src/sim/settlement'

function ports() {
  const s = start()
  s.stock = {grain: 900, timber: 900, ore: 900}
  for (const id of [1,2]) s.sites.push({
    kind:'harbour', id, ...berths[id-1]!, progress:999,
    fleet: {trips:[],build:0,trade:false},
  })
  return s
}

test('two harbours build independently through reload and cancel a specific waiting or active hull once', () => {
  const source = ports()
  for (const kind of [0,1,1,fisher,fisher])
    direct(source,{type:'realm', action:'ship', index:kind, crew:[1,2,2]})
  const s = decode(snapshot(source, 'shipyard')).state
  const [a,b] = s.sites.map(p=>p.fleet!) as [NonNullable<(typeof s.sites)[number]['fleet']>, NonNullable<(typeof s.sites)[number]['fleet']>]
  expect(shipOrders(a).map(v=>v.hull)).toEqual([0,1,1,fisher])
  expect(shipOrders(a)).toEqual(shipOrders(b))
  expect(s.production[1]!.order).toEqual(['ship','ship','ship','ship'])
  expect(s.stock).toEqual({grain:900,timber:520,ore:810})
  const cancel = (ticket: number) => direct(s,{type:'realm',action:'cancelShip',index:1,ticket})
  cancel(2)
  cancel(2)
  expect(shipOrders(a).map(v=>v.ticket)).toEqual([1,3,4])
  expect(s.stock.timber).toBe(585)
  cancel(1)
  expect(a.hull).toBe(1)
  expect(a.build).toBe(campaignRules.shipSeconds[1]! * settings.tick)
  a.build = b.build = 1
  step(s)
  cancel(3)
  expect(a.hull).toBe(fisher)
  expect(b.hull).toBe(1)
  expect(s.realm.ships.map(v=>v.kind).sort()).toEqual([0,1])
  expect(s.stock.timber).toBe(625)
  expect(s.production[1]!.order).toEqual(['ship'])
  expect(s.production[2]!.order).toEqual(['ship','ship','ship'])
})

test('full queues, fishing berth limits, insufficient resources and dismantling keep exact accounts', () => {
  const s = ports()
  const p = s.sites[0]!
  p.level = 2
  for (let i=0; i<3; i++) orderShip(s,p,fisher)
  expect(shipOrders(p.fleet!)).toHaveLength(2)
  for (let i=0; i<10; i++) orderShip(s,p,1)
  expect(shipOrders(p.fleet!)).toHaveLength(battle.queue)
  expect(s.stock.timber).toBe(900 - 40 - 65*(battle.queue-2))
  const refund = salvage(p)
  demolish(s,p.id)
  expect(s.production[p.id]).toBeUndefined()
  expect(s.stock).toEqual({grain:900+refund.grain,timber:900+refund.timber,ore:900+refund.ore})
  s.stock.ore=0
  orderShip(s,s.sites[0]!,1)
  expect(s.stock.timber).toBe(900+refund.timber)
  expect(shipOrders(s.sites[0]!.fleet!)).toHaveLength(0)
})

test('a legacy fishing launch with no hull identifier can finish without losing the next ship', () => {
  const s = ports()
  const p=s.sites[0]!
  p.fleet!.build=1
  s.production[p.id]={order:['ship'],training:0}
  orderShip(s,p,0)
  step(s)
  expect(s.realm.ships[0]?.kind).toBe(fisher)
  expect(shipOrders(p.fleet!)).toEqual([{hull:0,ticket:1}])
})
