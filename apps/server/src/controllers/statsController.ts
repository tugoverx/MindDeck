import { Request, Response } from "express";
import { Types } from "mongoose";
import Card from "../models/Card.js";
import Deck from "../models/Deck.js";
import ReviewState from "../models/ReviewState.js";

export async function overview(req: Request, res: Response) {
  const userId = (req as any).user?.sub;
  const userObjectId = new Types.ObjectId(userId);
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
  const todayFilter = { user: userId, reviewedAt: { $gte: start, $lte: end } };

  const [dueToday, reviewedToday, todays] = await Promise.all([
    Card.countDocuments({ owner: userId, "sm2.due": { $lte: end } }),
    ReviewState.countDocuments(todayFilter),
    ReviewState.find(todayFilter, { quality: 1, _id: 0 }).lean(),
  ]);
  const correct = todays.filter((review) => review.quality >= 3).length;
  const accuracy = todays.length ? correct / todays.length : 1;

  const past = new Date(start);
  past.setUTCDate(past.getUTCDate() - 999);
  const days = await ReviewState.aggregate([
    { $match: { user: userObjectId, reviewedAt: { $gte: past } } },
    {
      $project: {
        day: { $dateToString: { format: "%Y-%m-%d", date: "$reviewedAt", timezone: "UTC" } },
      },
    },
    { $group: { _id: "$day" } },
    { $sort: { _id: 1 } },
  ]);
  const setDays = new Set(days.map((day: { _id: string }) => day._id));
  let streak = 0;
  const streakStart = setDays.has(start.toISOString().slice(0, 10)) ? 0 : 1;
  for (let i = streakStart; i < 1000; i++) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (setDays.has(key)) streak++;
    else break;
  }

  const decks = await Deck.find({ owner: userId }, { title: 1 });
  const byDeck = await Promise.all(
    decks.map(async (deck) => {
      const [due, reviewed] = await Promise.all([
        Card.countDocuments({ owner: userId, deck: deck._id, "sm2.due": { $lte: end } }),
        ReviewState.countDocuments({
          user: userId,
          deck: deck._id,
          reviewedAt: { $gte: start, $lte: end },
        }),
      ]);
      return { deckId: deck._id, title: deck.title, due, reviewedToday: reviewed };
    })
  );

  res.json({ dueToday, reviewedToday, accuracy, streakDays: streak, byDeck });
}
