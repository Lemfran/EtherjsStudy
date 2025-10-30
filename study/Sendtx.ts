import dotenv from 'dotenv';
import { ethers } from "ethers";
dotenv.config();

const ALCHEMY_MAINNET_URL = 'https://eth-sepolia.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';
const provider = new ethers.JsonRpcProvider(ALCHEMY_MAINNET_URL)

const privateKey = process.env.PRIVATE_KEY_1!
const privateKey2 = process.env.PRIVATE_KEY_2!

const wallet = new ethers.Wallet(privateKey, provider)
const wallet2 = new ethers.Wallet(privateKey2, provider)

const main = async () => {
    const address1 = await wallet.getAddress()
    const address2 = await wallet2.getAddress()
    

    console.log(`1. 获取钱包地址`);
    console.log(`钱包1地址: ${address1}`);
    console.log(`钱包2地址: ${address2}`);


    const txCount = await provider.getTransactionCount(wallet)
    const txCount2 = await provider.getTransactionCount(wallet2)
    console.log(`钱包1发送交易次数: ${txCount}`)
    console.log(`钱包2发送交易次数: ${txCount2}`)

        // 5. 发送ETH
    // 如果这个钱包没goerli测试网ETH了，去水龙头领一些，钱包地址: 0xe16C1623c1AA7D919cd2241d8b36d9E79C1Be2A2
    // 1. chainlink水龙头: https://faucets.chain.link/goerli
    // 2. paradigm水龙头: https://faucet.paradigm.xyz/
    console.log(`\n5. 发送ETH（测试网）`);
    // i. 打印交易前余额
    console.log(`i. 发送前余额`)
    console.log(`钱包1: ${ethers.formatEther(await provider.getBalance(wallet))} ETH`)
    console.log(`钱包2: ${ethers.formatEther(await provider.getBalance(wallet2))} ETH`)

    // ii. 构造交易请求，参数：to为接收地址，value为ETH数额
    const tx = {
        to: address2,
        value: ethers.parseEther("0.001")
    }

    // iii. 发送交易，获得收据
    console.log(`\nii. 等待交易在区块链确认（需要几分钟）`)
    const receipt = await wallet.sendTransaction(tx)
    await receipt.wait() // 等待链上确认交易
    console.log(receipt) // 打印交易详情
    // iv. 打印交易后余额
    console.log(`\niii. 发送后余额`)
    console.log(`钱包1: ${ethers.formatEther(await provider.getBalance(wallet))} ETH`)
    console.log(`钱包2: ${ethers.formatEther(await provider.getBalance(wallet2))} ETH`)



}

main()
    
