using Syllabore;
using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using System.Text;
using Syllabore;

namespace oddsy.Models
{
    public class Game
    {

        //id
        public Guid Id { get; set; }= Guid.NewGuid();

        //allowed moves,
        public List<Move> Moves { get; set; }= new()    {
        new Move { Name = "Rock" },
        new Move { Name = "Paper" },
        new Move { Name = "Scissors" }
        };

        //computers move(use id)
        public Guid ComputerMoveId {  get; set; }

        //users move  (use id to make referencing simple in case of name changes)
        public Guid UserMoveId { get; set; }

        public string? Hmac { get; set; }
        public string? Nonce { get; set; }
        public string? Key { get; set; }

        private static readonly NameGenerator Names = new("aeo", "kzvrxthdn");
        private string NewName()
        {
            string name;
            do
            {
                name = Names.Next();
            }
            while (Moves.Any(m => m.Name == name));

            return name;
        }




        //pick computer move method, randomly pick from the list of moves, call generatenonce, call generate hmac, 

        public void PickComputerMove()
        {
            Move randomMove = Moves[Random.Shared.Next(Moves.Count)];
            this.ComputerMoveId = randomMove.Id;
            this.Hmac = this.GenerateHMac(randomMove);

        }


        //generate hmac for every new computer move, take move and nonce as params, return hmac
        public string GenerateHMac(Move ComputerMove)
        {
            byte[] NonceBytes = RandomNumberGenerator.GetBytes(32);
            string Nonce = Convert.ToBase64String(NonceBytes);
            this.Nonce = Nonce;


            byte[] keyBytes = RandomNumberGenerator.GetBytes(32);
            string key = Convert.ToBase64String(keyBytes);
            this.Key = key;

            string message = ComputerMove.Id.ToString() + ":" + Nonce;

            byte[] messageBytes = Encoding.UTF8.GetBytes(message);

            byte[] hmacBytes = HMACSHA256.HashData(keyBytes, messageBytes);

            string hmac = Convert.ToHexString(hmacBytes);
        

            return hmac;

        }

        //determine winner, compare players move to computer move, take user anbd comp moves and comare and return winner

        public string DetermineWinner(Guid userMoveId, Guid compMoveId)
        {
            int n = this.Moves.Count;
            if (n % 2 == 0 || n < 3)
            {
                return "Wrong number of moves";
            }

            Move? userMove = this.Moves.Find(m => m.Id == userMoveId);
            Move? compMove = this.Moves.Find(m => m.Id == compMoveId);

            if (userMove is null || compMove is null)
            {
                return "Invalid move ID";
            }

            int userMoveIndex = this.Moves.IndexOf(userMove);
            int compMoveIndex = this.Moves.IndexOf(compMove);

            if (userMoveIndex == compMoveIndex) { return "Draw"; }


            int k = (n - 1) / 2;
            int bound = 0;

            if (userMoveIndex - k >= 0)
            {
                bound = userMoveIndex - k;
                if (compMoveIndex < userMoveIndex && compMoveIndex >= bound)
                {
                    return "User";
                }
                else
                {
                    return "Computer";
                }

            }
            else
            {
                bound = n + userMoveIndex - k;
                if (compMoveIndex < userMoveIndex || compMoveIndex >= bound)
                {
                    return "User";
                }
                else
                {
                    return "Computer";
                }

            }
        }

        public bool AddMoves()
        {
            string name1 = NewName();
            string name2 = NewName();

            Move move1 = new Move
            {
                Id = Guid.NewGuid(),
                Name = name1
            };

            Move move2 = new Move
            {
                Id = Guid.NewGuid(),
                Name = name2
            };

            Moves.Add(move1);
            Moves.Add(move2);

            return true;
        }

        //rearange moves
        public bool RearangeMoves(List<Guid> ids)
        {
            bool valid = ids.All(id => this.Moves.Any(move => move.Id == id));
            if (ids.Count != this.Moves.Count || !valid || ids.Distinct().Count() != ids.Count) {return false;}
            List<Move> newOrder = [];

            foreach (Guid id in ids)
            {
                Move move=this.Moves.Find(m=>m.Id== id);
                newOrder.Add(move);
            }

            Moves.Clear();
            Moves.AddRange(newOrder);

            return true;

        }

        //modify name of the move
        public bool RenameMove(Guid id, string newName)
        {
            Move? move = Moves.Find(m => m.Id == id);

            if (move == null) return false;

            move.Name = newName;
            return true;
        }

        //delete move

        public bool DeleteMove(Guid id1, Guid id2)
        {
            Move? move1 = Moves.Find(m => m.Id == id1);
            Move? move2 = Moves.Find(m => m.Id == id2);

            if (move1 == null || move2==null || id1 == id2 || this.Moves.Count - 2 < 3) return false;

            Moves.Remove(move1);
            Moves.Remove(move2);
            return true;

        }

    }
}
