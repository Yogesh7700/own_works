# Restaurant Dispatch Board (prototype)

## Problem
Restaurants sometimes mark food as ready before it is. The rider waits, the customer is told the food is waiting for the rider, and the rider gets blamed.

## Idea
- Send the rider based on prep time and travel time.
- Never tell the customer the food is waiting for the rider just because the restaurant marked it ready.
- Let the rider report "food is not ready", and keep count against the restaurant.
- Track how long riders wait at the restaurant.

## Limits
Front-end simulation only. Both restaurant and rider buttons are on one screen, there is no server, and data clears on refresh.
