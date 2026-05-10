import { openai } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { Schema } from "effect"

class BettyReviewResult extends Schema.Class<BettyReviewResult>("BettyReviewResult")({
  rating: Schema.Number.pipe(Schema.between(1, 5)),
  summary: Schema.String,
  highlights: Schema.Array(Schema.String),
  recommended: Schema.Boolean,
}) { }

const main = async () => {
  const result = await generateObject({
    model: openai("gpt-4o-mini"),
    // This works fine
    // schema: Schema.standardSchemaV1(
    //   Schema.Struct(BettyReviewResult.fields),
    // ),
    // This one fails
    schema: Schema.standardSchemaV1(BettyReviewResult),
    prompt:
      "Write a short review for a cozy neighborhood diner called Betty's. Include a 1-5 rating, a one-line summary, three highlights, and whether you recommend it.",
  })

  console.log(JSON.stringify(result, null, 2))
}

await main()
