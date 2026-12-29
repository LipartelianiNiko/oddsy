using oddsy.Models;

namespace oddsy.DTO
{
    public class MoveResponseDto
    {
        public string Winner { get; set; }
        public Move ComputerMove { get; set; }
        public string Hmac { get; set; }
        public string Nonce { get; set; }
        public string Key { get; set; }

        // Next round
        public string NextHmac { get; set; }
    }
}
