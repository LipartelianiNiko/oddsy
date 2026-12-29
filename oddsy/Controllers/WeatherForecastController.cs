using Microsoft.AspNetCore.DataProtection.KeyManagement;
using Microsoft.AspNetCore.Mvc;
using oddsy.Controllers;
using oddsy.DTO;
using oddsy.Models;
using System.Reflection;
using System.Security.Cryptography;
using System.Xml.Linq;
using Syllabore;


namespace oddsy.Controllers
{
    [ApiController]
    public class WeatherForecastController : ControllerBase

    {
        private readonly GameStore _gameStore;


        public WeatherForecastController(GameStore gameStore)
        {
            _gameStore = gameStore;
        }

        [HttpPost("/game")]
        public IActionResult CreateGame()
        {
            Game game = new Game();
            _gameStore.AddGame(game);
            game.PickComputerMove();

            return Ok(new
            {
                gameId = game.Id,
                moves = game.Moves,
                hmac = game.Hmac
            });
        }

        [HttpPost("/game/{gameId}/move")]
        public IActionResult PlayerMove(Guid gameId, [FromBody] MoveRequest request)
        {
            _gameStore.Games.TryGetValue(gameId, out Game? game);

            if (game == null)
            {
                return NotFound("Game not found");
            }

            if (!game.Moves.Any(m => m.Id == request.MoveId))
            {
                return BadRequest("Invalid move ID");
            }

            game.UserMoveId = request.MoveId;
            var winner = game.DetermineWinner(game.UserMoveId, game.ComputerMoveId);
            var oldHmac = game.Hmac;
            var oldNonce = game.Nonce;
            var oldKey = game.Key;
            var oldCompMove = game.Moves.Find(m => m.Id == game.ComputerMoveId);
            game.PickComputerMove();
            game.UserMoveId = Guid.Empty;

            var response = new MoveResponseDto
            {
                Winner = winner,
                ComputerMove = oldCompMove,
                Hmac = oldHmac,
                Nonce = oldNonce,
                Key = oldKey,
                NextHmac = game.Hmac
            };
            return Ok(response);
        }


        [HttpPost("/game/{gameId}/moves")]
        public IActionResult AddMove(Guid gameId)
        {
            _gameStore.Games.TryGetValue(gameId, out Game? game);

            if (game == null)
            {
                return NotFound("Game not found");
            }

            if (!game.AddMoves())
            {
                return BadRequest("No more move names available");
            }
            game.PickComputerMove();

            return Ok(new
            {
                moves = game.Moves,
                hmac = game.Hmac
            });
        }

        [HttpPut("/game/{gameId}/moves")]
        public IActionResult RearangeMoves(Guid gameId, [FromBody] RearrangeMovesRequest request)
        {
            _gameStore.Games.TryGetValue(gameId, out Game? game);

            if (game == null)
            {
                return NotFound("Game not found");
            }

            if (!game.RearangeMoves(request.MoveIds))
            {
                return BadRequest("Invalid move order");
            }


            return Ok(game.Moves);

        }

        [HttpPut("/game/{gameId}/moves/{moveId}")]
        public IActionResult ChangeMoveName(Guid gameId, Guid moveId, [FromBody] string name)
        {
            _gameStore.Games.TryGetValue(gameId, out Game? game);

            if (game == null)
            {
                return NotFound("Game not found");
            }


            if (!game.RenameMove(moveId, name))
            {
                return BadRequest("Can not change name, Invalid move ID or name");
            }

            return Ok(game.Moves);

        }


        [HttpDelete("/game/{gameId}/moves/{moveId1}/{moveId2}")]
        public IActionResult DeleteMoves(Guid gameId, Guid moveId1, Guid moveId2)
        {
            _gameStore.Games.TryGetValue(gameId, out Game? game);

            if (game == null)
            {
                return NotFound("Game not found");
            }

            if (!game.DeleteMove(moveId1, moveId2))
            {
                return BadRequest("Can not delete moves, Invalid move IDs or deletion would violate game rules");
            }


            game.PickComputerMove();

            return Ok(new
            {
                moves = game.Moves,
                hmac = game.Hmac
            });

        }

    }
}
