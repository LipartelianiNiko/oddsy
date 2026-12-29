namespace oddsy.Models
{
    public class GameStore
    {
        public Dictionary<Guid, Game> Games { get; } = new ();



        public void AddGame(Game game)
        {
            Games.TryAdd(game.Id, game);
        }
    }

}