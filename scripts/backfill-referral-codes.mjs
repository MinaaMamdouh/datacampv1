// Gives every account that exists today its personal referral code.
// New accounts get theirs at approval; this is for the ones created before.
import { PrismaClient } from '@prisma/client'
import crypto from 'node:crypto'

const prisma = new PrismaClient()
const alphabet = 'BCDFGHJKLMNPQRSTVWXZ23456789'
const newCode = () => [...crypto.randomBytes(8)].map((b) => alphabet[b % alphabet.length]).join('')

const users = await prisma.user.findMany({ where: { referralCode: null }, select: { id: true } })
let made = 0
for (const user of users) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      await prisma.referralCode.create({ data: { code: newCode(), ownerType: 'USER', userId: user.id } })
      made += 1
      break
    } catch {
      // collision, try another code
    }
  }
}
console.log(`accounts without a code: ${users.length}, codes created: ${made}`)
await prisma.$disconnect()
