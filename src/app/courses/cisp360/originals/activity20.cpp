// Security-hardened coursework revision. Original bytes remain in Git history.
#include <cctype>
#include <iostream>
#include <string>

constexpr std::size_t maxTokenLength = 24;
int sumOfNum(const std::string& serialNum);

int main()
{
    std::string serialNum;
    serialNum.reserve(maxTokenLength);
    char ch;
    std::cout << "Enter a series of digits with no spaces between them :";

    // Read one character at a time, preserving token-based input while
    // refusing a token that exceeds the original 24-character capacity.
    while (std::cin.get(ch)) {
        const unsigned char byte = static_cast<unsigned char>(ch);
        if (std::isspace(byte)) {
            if (!serialNum.empty()) break;
            continue;
        }
        if (serialNum.size() == maxTokenLength || byte < 0x21 || byte > 0x7e) {
            std::cerr << "Error: enter 1-24 printable ASCII characters without spaces.\n";
            return 1;
        }
        serialNum.push_back(ch);
    }
    if (std::cin.bad() || serialNum.empty()) {
        std::cerr << "Error: an input token is required.\n";
        return 1;
    }
    std::cout << sumOfNum(serialNum);
    return 0;
}

int sumOfNum(const std::string& serialNum)
{
    int sum = 0;
    for (char ch : serialNum) {
        if (ch >= '0' && ch <= '9') sum += ch - '0';
    }
    return sum;
}
