import { ethers } from "ethers";
import dotenv from 'dotenv';
dotenv.config();

// 利用Alchemy的rpc节点连接以太坊网络
const ALCHEMY_SEPOLIA_URL = 'https://eth-sepolia.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';
const provider = new ethers.JsonRpcProvider(ALCHEMY_SEPOLIA_URL);

// 利用私钥和provider创建wallet对象
const privateKey = process.env.PRIVATE_KEY_1!
//检查私钥是否存在
if (!privateKey) {
    throw new Error("PRIVATE_KEY_1 is not defined in environment variables");
}
const privateKey2 = process.env.PRIVATE_KEY_2!
//检查私钥是否存在
if (!privateKey2) {
    throw new Error("PRIVATE_KEY_2 is not defined in environment variables");
}
const wallet1 = new ethers.Wallet(privateKey, provider)
const wallet2 = new ethers.Wallet(privateKey2, provider)

// WETH的ABI
const abiWETH = [
    "event Approval(address indexed src, address indexed guy, uint wad)",
    "event Deposit(address indexed dst, uint wad)",
    "function allowance(address,address) view returns (uint256)",
    "function approve(address guy, uint256 wad) returns (bool)",
    "function balanceOf(address) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function deposit() payable",
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function totalSupply() view returns (uint256)",
    "function transfer(address dst, uint256 wad) returns (bool)",
    "function transferFrom(address src, address dst, uint256 wad) returns (bool)",
    "function withdraw(uint256 wad)",
    "receive() payable"
];

// WETH合约地址（Sepolia测试网）
const addressWETH = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9' // WETH Contract


// 声明可写合约 只读函数另一个钱包也可以随意调用，但是要修改合约状态的函数，只能用钱包1调用（因为要签名）
const contractWETH = new ethers.Contract(addressWETH, abiWETH, wallet1)


const main = async () => {
    console.log("=======  WETH Contract =======")
    const address1 = await wallet1.getAddress()
    const address2 = await wallet2.getAddress()
    // 读取WETH合约的链上信息（WETH abi）
    console.log("\n1. 读取WETH余额")
    const balanceWETH1 = await contractWETH.balanceOf(address1)
    const balanceWETH2 = await contractWETH.balanceOf(address2)
    console.log(`钱包1存款前WETH持仓: ${ethers.formatEther(balanceWETH1)}\n`)
    console.log(`钱包2存款前WETH持仓: ${ethers.formatEther(balanceWETH2)}\n`)
        console.log("\n2. 调用desposit()函数，存入0.1 ETH")
    // 发起交易
    const tx = await contractWETH.deposit({value: ethers.parseEther("0.1")})
    // 等待交易上链
    await tx.wait()
    console.log(`交易详情：`)
    console.log(tx)
    const balanceWETH_deposit = await contractWETH.balanceOf(address1)
    console.log(`存款后WETH持仓: ${ethers.formatEther(balanceWETH_deposit)}\n`)

    // console.log("\n3. 调用transfer()函数，给wallet2转账0.001 WETH")
    // // 发起交易
    // const tx2 = await contractWETH.transfer(address2, ethers.parseEther("0.001"))
    // // 等待交易上链
    // await tx2.wait()
    // const balanceWETH_transfer1 = await contractWETH.balanceOf(address1)
    // const balanceWETH_transfer2 = await contractWETH.balanceOf(address2)
    // console.log(`wallet转账后WETH持仓: ${ethers.formatEther(balanceWETH_transfer1)}\n`)
    // console.log(`wallet2转账后WETH持仓: ${ethers.formatEther(balanceWETH_transfer2)}\n`)
}

main()
